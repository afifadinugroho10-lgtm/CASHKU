<?php

namespace App\Http\Controllers;

use App\Models\Transaction;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class CalendarController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $validated = validator(
            [
                'month' => $request->input(
                    'month',
                    now('Asia/Jakarta')->month
                ),
                'year' => $request->input(
                    'year',
                    now('Asia/Jakarta')->year
                ),
            ],
            [
                'month' => ['required', 'integer', 'between:1,12'],
                'year' => ['required', 'integer', 'between:2000,2100'],
            ]
        )->validate();

        $month = (int) $validated['month'];
        $year = (int) $validated['year'];

        $startDate = Carbon::create($year, $month, 1)
            ->startOfMonth()
            ->toDateString();

        $endDate = Carbon::create($year, $month, 1)
            ->endOfMonth()
            ->toDateString();

        $transactions = Transaction::query()
            ->where('user_id', $user->id)
            ->whereBetween('transaction_date', [$startDate, $endDate])
            ->with([
                'category:id,name,icon,color',
                'wallet:id,name',
            ])
            ->orderBy('transaction_date')
            ->orderBy('id')
            ->get()
            ->map(function ($transaction) {
                return [
                    'id' => $transaction->id,
                    'title' => $transaction->title,
                    'type' => $transaction->type,
                    'amount' => (int) $transaction->amount,
                    'transaction_date' => $transaction->transaction_date
                        ->toDateString(),
                    'category' => $transaction->category,
                    'wallet' => $transaction->wallet,
                    'description' => $transaction->description,
                ];
            });

        $income = (int) $transactions
            ->where('type', 'income')
            ->sum('amount');

        $expense = (int) $transactions
            ->where('type', 'expense')
            ->sum('amount');

        return Inertia::render('Calendar/Index', [
            'transactions' => $transactions,
            'summary' => [
                'income' => $income,
                'expense' => $expense,
                'balance' => $income - $expense,
                'transaction_count' => $transactions->count(),
            ],
            'filters' => [
                'month' => $month,
                'year' => $year,
            ],
        ]);
    }
}
