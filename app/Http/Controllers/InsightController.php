<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class InsightController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'month' => ['nullable', 'integer', 'between:1,12'],
            'year' => ['nullable', 'integer', 'between:2000,2100'],
        ]);

        $month = (int) ($validated['month'] ?? now('Asia/Jakarta')->month);
        $year = (int) ($validated['year'] ?? now('Asia/Jakarta')->year);

        $startDate = Carbon::create(
            $year,
            $month,
            1,
            0,
            0,
            0,
            'Asia/Jakarta'
        )->startOfMonth();

        $endDate = $startDate->copy()->endOfMonth();

        $previousStart = $startDate->copy()->subMonth()->startOfMonth();
        $previousEnd = $startDate->copy()->subMonth()->endOfMonth();

        // Transaksi bulan yang dipilih
        $transactions = Transaction::query()
            ->where('user_id', $user->id)
            ->whereBetween('transaction_date', [
                $startDate->toDateString(),
                $endDate->toDateString(),
            ]);

        $income = (int) (clone $transactions)
            ->where('type', 'income')
            ->sum('amount');

        $expense = (int) (clone $transactions)
            ->where('type', 'expense')
            ->sum('amount');

        $balance = $income - $expense;

        $transactionCount = (clone $transactions)->count();

        $savingsRate = $income > 0
            ? round(($balance / $income) * 100, 1)
            : 0;

        // Perbandingan dengan bulan sebelumnya
        $previousIncome = (int) Transaction::query()
            ->where('user_id', $user->id)
            ->where('type', 'income')
            ->whereBetween('transaction_date', [
                $previousStart->toDateString(),
                $previousEnd->toDateString(),
            ])
            ->sum('amount');

        $previousExpense = (int) Transaction::query()
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->whereBetween('transaction_date', [
                $previousStart->toDateString(),
                $previousEnd->toDateString(),
            ])
            ->sum('amount');

        $incomeChange = $this->percentageChange(
            $previousIncome,
            $income
        );

        $expenseChange = $this->percentageChange(
            $previousExpense,
            $expense
        );

        $previousBalance = $previousIncome - $previousExpense;

        $balanceChange = $this->percentageChange(
            $previousBalance,
            $balance
        );

        // Pengeluaran berdasarkan kategori
        $categoryExpenses = (clone $transactions)
            ->where('type', 'expense')
            ->with('category:id,name,color,icon')
            ->selectRaw('category_id, SUM(amount) as total')
            ->groupBy('category_id')
            ->orderByDesc('total')
            ->get()
            ->map(function ($item) use ($expense) {
                return [
                    'name' => $item->category?->name ?? 'Tanpa Kategori',
                    'color' => $item->category?->color ?? '#94A3B8',
                    'icon' => $item->category?->icon ?? 'Tag',
                    'total' => (int) $item->total,
                    'percentage' => $expense > 0
                        ? round(($item->total / $expense) * 100, 1)
                        : 0,
                ];
            })
            ->values();

        // Tren keuangan enam bulan terakhir
        $monthlyData = collect(range(5, 0))
            ->map(function ($offset) use ($user, $startDate) {
                $date = $startDate->copy()->subMonths($offset);

                $monthlyTransactions = Transaction::query()
                    ->where('user_id', $user->id)
                    ->whereYear('transaction_date', $date->year)
                    ->whereMonth('transaction_date', $date->month);

                return [
                    'month' => $date->translatedFormat('M'),
                    'year' => $date->year,
                    'income' => (int) (clone $monthlyTransactions)
                        ->where('type', 'income')
                        ->sum('amount'),
                    'expense' => (int) (clone $monthlyTransactions)
                        ->where('type', 'expense')
                        ->sum('amount'),
                ];
            })
            ->values();

        return Inertia::render('Insights/Index', [
            'summary' => [
                'income' => $income,
                'expense' => $expense,
                'balance' => $balance,
                'transaction_count' => $transactionCount,
                'savings_rate' => $savingsRate,
            ],

            'categoryExpenses' => $categoryExpenses,

            'monthlyData' => $monthlyData,

            'comparison' => [
                'income' => $incomeChange,
                'expense' => $expenseChange,
                'balance' => $balanceChange,
                'previous_income' => $previousIncome,
                'previous_expense' => $previousExpense,
                'previous_balance' => $previousBalance,
            ],

            'filters' => [
                'month' => $month,
                'year' => $year,
            ],
        ]);
    }

    private function percentageChange(int $previous, int $current): float
    {
        if ($previous === 0) {
            return $current > 0 ? 100 : 0;
        }

        return round((($current - $previous) / abs($previous)) * 100, 1);
    }
}
