<?php

namespace App\Http\Controllers;

use App\Exports\FinancialReportExport;
use App\Models\Transaction;
use Barryvdh\DomPDF\Facade\Pdf;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Maatwebsite\Excel\Facades\Excel;

class ReportController extends Controller
{
    public function index(Request $request)
    {
        $report = $this->getReportData($request);

        return Inertia::render('Reports/Index', [
            'summary' => [
                'income' => $report['income'],
                'expense' => $report['expense'],
                'balance' => $report['balance'],
                'transaction_count' => $report['transaction_count'],
            ],
            'chartData' => $report['chartData'],
            'categoryExpenses' => $report['categoryExpenses'],
            'transactions' => $report['transactions']->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'title' => $transaction->title,
                    'type' => $transaction->type,
                    'amount' => (int) $transaction->amount,
                    'transaction_date' => Carbon::parse(
                        $transaction->transaction_date,
                        'Asia/Jakarta'
                    )->toDateString(),
                    'category' => $transaction->category,
                    'wallet' => $transaction->wallet,
                ];
            })->values(),
            'filters' => [
                'month' => $report['month'],
                'year' => $report['year'],
            ],
        ]);
    }

    public function exportExcel(Request $request)
    {
        $data = $this->getReportData($request);

        $month = $data['month'];
        $year = $data['year'];

        return Excel::download(
            new FinancialReportExport($data),
            "Laporan-CASHKU-{$month}-{$year}.xlsx"
        );
    }

    public function exportPdf(Request $request)
    {
        $data = $this->getReportData($request);

        $pdf = Pdf::loadView('reports.pdf', $data)
            ->setPaper('a4', 'landscape');

        $month = $data['month'];
        $year = $data['year'];

        return $pdf->download("Laporan-CASHKU-{$month}-{$year}.pdf");
    }

    protected function getReportData(Request $request): array
    {
        $user = $request->user();

        $validated = validator(
            [
                'month' => $request->input('month', now('Asia/Jakarta')->month),
                'year' => $request->input('year', now('Asia/Jakarta')->year),
            ],
            [
                'month' => ['required', 'integer', 'between:1,12'],
                'year' => ['required', 'integer', 'between:2000,2100'],
            ]
        )->validate();

        $month = (int) $validated['month'];
        $year = (int) $validated['year'];

        $period = Carbon::create($year, $month, 1, 0, 0, 0, 'Asia/Jakarta');
        $startDate = $period->copy()->startOfMonth()->toDateString();
        $endDate = $period->copy()->endOfMonth()->toDateString();

        $baseQuery = Transaction::query()
            ->where('user_id', $user->id)
            ->whereBetween('transaction_date', [$startDate, $endDate]);

        $income = (int) (clone $baseQuery)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (int) (clone $baseQuery)
            ->where('type', 'expense')
            ->sum('amount');

        $transactions = (clone $baseQuery)
            ->with([
                'category:id,name,icon,color',
                'wallet:id,name',
            ])
            ->orderByDesc('transaction_date')
            ->orderByDesc('id')
            ->get();

        $categoryExpenses = (clone $baseQuery)
            ->where('type', 'expense')
            ->whereNotNull('category_id')
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->with('category:id,name,icon,color')
            ->orderByDesc('total')
            ->get()
            ->map(function ($item) use ($expense) {
                $total = (int) $item->total;

                return [
                    'category_id' => $item->category_id,
                    'name' => $item->category?->name ?? 'Lainnya',
                    'category' => $item->category,
                    'total' => $total,
                    'percentage' => $expense > 0
                        ? round(($total / $expense) * 100, 1)
                        : 0,
                ];
            })
            ->values();

        $dailyTransactions = (clone $baseQuery)
            ->selectRaw("
                transaction_date,
                SUM(CASE WHEN type = 'income' THEN amount ELSE 0 END) AS income,
                SUM(CASE WHEN type = 'expense' THEN amount ELSE 0 END) AS expense
            ")
            ->groupBy('transaction_date')
            ->orderBy('transaction_date')
            ->get()
            ->keyBy(function ($item) {
                return Carbon::parse($item->transaction_date, 'Asia/Jakarta')->toDateString();
            });

        $chartData = [];
        $daysInMonth = $period->daysInMonth;

        for ($day = 1; $day <= $daysInMonth; $day++) {
            $date = $period->copy()->day($day);
            $dateKey = $date->toDateString();
            $dailyData = $dailyTransactions->get($dateKey);

            $chartData[] = [
                'date' => $dateKey,
                'label' => $date->format('d M'),
                'income' => (int) ($dailyData->income ?? 0),
                'expense' => (int) ($dailyData->expense ?? 0),
            ];
        }

        return [
            'period' => $period,
            'month' => $month,
            'year' => $year,
            'income' => $income,
            'expense' => $expense,
            'balance' => $income - $expense,
            'transaction_count' => $transactions->count(),
            'chartData' => $chartData,
            'categoryExpenses' => $categoryExpenses,
            'transactions' => $transactions,
        ];
    }
}