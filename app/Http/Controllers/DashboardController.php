<?php

namespace App\Http\Controllers;

use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $now = Carbon::now('Asia/Jakarta');

        $startOfMonth = $now->copy()->startOfMonth()->toDateString();
        $endOfMonth = $now->copy()->endOfMonth()->toDateString();

        // 1. TOTAL SALDO SELURUH DOMPET

        $initialBalance = (int) $user->wallets()
            ->sum('initial_balance');

        $transactionTotals = $user->transactions()
            ->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->get()
            ->keyBy('type');

        $totalIncome = (int) ($transactionTotals->get('income')?->total ?? 0);
        $totalExpense = (int) ($transactionTotals->get('expense')?->total ?? 0);

        $totalBalance = $initialBalance + $totalIncome - $totalExpense;

        // 2. PEMASUKAN DAN PENGELUARAN BULAN INI

        $monthlyTotals = $user->transactions()
            ->whereBetween('transaction_date', [
                $startOfMonth,
                $endOfMonth,
            ])
            ->selectRaw('type, SUM(amount) as total')
            ->groupBy('type')
            ->get()
            ->keyBy('type');

        $monthlyIncome = (int) ($monthlyTotals->get('income')?->total ?? 0);
        $monthlyExpense = (int) ($monthlyTotals->get('expense')?->total ?? 0);

        $monthlyRemaining = $monthlyIncome - $monthlyExpense;

        // 3. GRAFIK ENAM BULAN TERAKHIR

        $chartStart = $now->copy()
            ->subMonths(5)
            ->startOfMonth();

        $monthlyTransactions = $user->transactions()
            ->whereBetween('transaction_date', [
                $chartStart->toDateString(),
                $endOfMonth,
            ])
            ->selectRaw("
                DATE_FORMAT(transaction_date, '%Y-%m') as month,
                type,
                SUM(amount) as total
            ")
            ->groupBy('month', 'type')
            ->get();

        $monthNames = [
            1 => 'Jan',
            2 => 'Feb',
            3 => 'Mar',
            4 => 'Apr',
            5 => 'Mei',
            6 => 'Jun',
            7 => 'Jul',
            8 => 'Agu',
            9 => 'Sep',
            10 => 'Okt',
            11 => 'Nov',
            12 => 'Des',
        ];

        $chartLabels = [];
        $chartIncome = [];
        $chartExpense = [];

        for ($i = 5; $i >= 0; $i--) {
            $month = $now->copy()->subMonths($i);
            $key = $month->format('Y-m');

            $monthData = $monthlyTransactions
                ->where('month', $key);

            $chartLabels[] = $monthNames[(int) $month->format('n')];

            $chartIncome[] = (int) $monthData
                ->where('type', 'income')
                ->sum('total');

            $chartExpense[] = (int) $monthData
                ->where('type', 'expense')
                ->sum('total');
        }

        // 4. TRANSAKSI TERBARU

        $recentTransactions = $user->transactions()
            ->with([
                'category:id,name',
                'wallet:id,name',
            ])
            ->latest('transaction_date')
            ->latest('id')
            ->take(5)
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'name' => $transaction->title,
                    'category' => $transaction->category?->name ?? 'Tanpa kategori',
                    'wallet' => $transaction->wallet?->name ?? '-',

                    'date' => Carbon::parse($transaction->transaction_date)
                        ->locale('id')
                        ->translatedFormat('d M Y'),

                    'amount' => (int) $transaction->amount,
                    'type' => $transaction->type,
                ];
            })
            ->values();

        // 5. JUMLAH DOMPET

        $walletCount = $user->wallets()->count();

        // 6. DATA DASHBOARD

        return Inertia::render('Dashboard', [
            'today' => $now
                ->locale('id')
                ->translatedFormat('l, d F Y'),

            'stats' => [
                'balance' => $totalBalance,
                'income' => $monthlyIncome,
                'expense' => $monthlyExpense,
                'walletCount' => $walletCount,
            ],

            'summary' => [
                'balance' => $totalBalance,
                'income' => $monthlyIncome,
                'expense' => $monthlyExpense,
                'remaining' => $monthlyRemaining,
            ],

            'chartData' => [
                'labels' => $chartLabels,
                'income' => $chartIncome,
                'expense' => $chartExpense,
            ],

            'recentTransactions' => $recentTransactions,
        ]);
    }
}
