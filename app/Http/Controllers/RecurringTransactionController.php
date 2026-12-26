<?php

namespace App\Http\Controllers;

use App\Models\RecurringTransaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class RecurringTransactionController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $recurringTransactions = $user->recurringTransactions()
            ->with([
                'wallet:id,name',
                'category:id,name,icon,color,type',
            ])
            ->orderByDesc('is_active')
            ->orderBy('next_date')
            ->get();

        $monthlyIncome = 0;
        $monthlyExpense = 0;

        foreach ($recurringTransactions as $item) {
            if (!$item->is_active) {
                continue;
            }

            $monthlyAmount = match ($item->frequency) {
                'daily' => $item->amount * 30,
                'weekly' => $item->amount * 52 / 12,
                'monthly' => $item->amount,
                'yearly' => $item->amount / 12,
                default => 0,
            };

            if ($item->type === 'income') {
                $monthlyIncome += $monthlyAmount;
            } else {
                $monthlyExpense += $monthlyAmount;
            }
        }

        return Inertia::render('Recurring/Index', [
            'recurringTransactions' => $recurringTransactions,

            'wallets' => $user->wallets()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name', 'type']),

            'categories' => $user->categories()
                ->orderBy('name')
                ->get(['id', 'name', 'type', 'icon', 'color']),

            'summary' => [
                'total' => $recurringTransactions->count(),
                'active' => $recurringTransactions
                    ->where('is_active', true)
                    ->count(),
                'monthly_income' => (int) round($monthlyIncome),
                'monthly_expense' => (int) round($monthlyExpense),
                'monthly_balance' => (int) round(
                    $monthlyIncome - $monthlyExpense
                ),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $this->validateRecurring($request, $user->id);

        DB::transaction(function () use ($user, $validated) {
            $user->recurringTransactions()->create([
                ...$validated,
                'is_active' => true,
                'last_processed_at' => null,
            ]);
        });

        return back()->with(
            'success',
            'Jadwal transaksi berhasil ditambahkan.'
        );
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        $recurring = $user->recurringTransactions()
            ->findOrFail($id);

        $validated = $this->validateRecurring($request, $user->id);

        DB::transaction(function () use ($recurring, $validated) {
            $recurring->update($validated);
        });

        return back()->with(
            'success',
            'Jadwal transaksi berhasil diperbarui.'
        );
    }

    public function toggleStatus(Request $request, $id)
    {
        $recurring = $request->user()
            ->recurringTransactions()
            ->findOrFail($id);

        DB::transaction(function () use ($recurring) {
            $recurring->update([
                'is_active' => !$recurring->is_active,
            ]);
        });

        return back()->with(
            'success',
            'Status jadwal berhasil diperbarui.'
        );
    }

    public function destroy(Request $request, $id)
    {
        $recurring = $request->user()
            ->recurringTransactions()
            ->findOrFail($id);

        DB::transaction(function () use ($recurring) {
            $recurring->delete();
        });

        return back()->with(
            'success',
            'Jadwal transaksi berhasil dihapus.'
        );
    }

    private function validateRecurring(
        Request $request,
        int $userId
    ): array {
        return $request->validate([
            'wallet_id' => [
                'required',
                'integer',
                Rule::exists('wallets', 'id')
                    ->where('user_id', $userId)
                    ->where('is_active', true),
            ],

            'category_id' => [
                'nullable',
                'integer',
                Rule::exists('categories', 'id')
                    ->where('user_id', $userId)
                    ->where('type', $request->input('type')),
            ],

            'type' => [
                'required',
                Rule::in(['income', 'expense']),
            ],

            'title' => [
                'required',
                'string',
                'max:150',
            ],

            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],

            'frequency' => [
                'required',
                Rule::in([
                    'daily',
                    'weekly',
                    'monthly',
                    'yearly',
                ]),
            ],

            'start_date' => [
                'required',
                'date',
            ],

            'next_date' => [
                'required',
                'date',
                'after_or_equal:start_date',
            ],

            'end_date' => [
                'nullable',
                'date',
                'after_or_equal:next_date',
            ],

            'description' => [
                'nullable',
                'string',
                'max:1000',
            ],
        ], [
            'wallet_id.exists' =>
                'Dompet tidak valid atau sedang nonaktif.',

            'category_id.exists' =>
                'Kategori tidak sesuai dengan jenis transaksi.',

            'next_date.after_or_equal' =>
                'Jadwal berikutnya tidak boleh sebelum tanggal mulai.',

            'end_date.after_or_equal' =>
                'Tanggal berakhir tidak boleh sebelum jadwal berikutnya.',
        ]);
    }
}
