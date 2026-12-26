<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class WalletController extends Controller
{
    /**
     * Menampilkan semua dompet pengguna.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $wallets = $user->wallets()
            ->withSum([
                'transactions as total_income' => function ($query) {
                    $query->where('type', 'income');
                },
            ], 'amount')
            ->withSum([
                'transactions as total_expense' => function ($query) {
                    $query->where('type', 'expense');
                },
            ], 'amount')
            ->withCount('transactions')
            ->latest()
            ->get()
            ->map(function ($wallet) {
                $income = (int) ($wallet->total_income ?? 0);
                $expense = (int) ($wallet->total_expense ?? 0);
                $initialBalance = (int) $wallet->initial_balance;

                return [
                    'id' => $wallet->id,
                    'name' => $wallet->name,
                    'type' => $wallet->type,
                    'color' => $wallet->color,
                    'description' => $wallet->description,

                    'initial_balance' => $initialBalance,
                    'income' => $income,
                    'expense' => $expense,

                    'balance' => $initialBalance + $income - $expense,

                    'is_active' => (bool) $wallet->is_active,
                    'transaction_count' => (int) $wallet->transactions_count,
                ];
            });

        return Inertia::render('Wallets/Index', [
            'wallets' => $wallets,
        ]);
    }

    /**
     * Membuat dompet baru.
     */
    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
            ],

            'type' => [
                'required',
                'in:cash,bank,e-wallet',
            ],

            'initial_balance' => [
                'required',
                'integer',
                'min:0',
                'max:999999999999999',
            ],

            'color' => [
                'nullable',
                'regex:/^#[0-9A-Fa-f]{6}$/',
            ],

            'description' => [
                'nullable',
                'string',
                'max:500',
            ],
        ]);

        $validated['is_active'] = true;

        DB::transaction(function () use ($request, $validated) {
            $request->user()->wallets()->create($validated);
        });

        return back()->with(
            'success',
            'Dompet berhasil ditambahkan.'
        );
    }

    /**
     * Memperbarui dompet.
     */
    public function update(Request $request, $id)
    {
        $wallet = $request->user()
            ->wallets()
            ->findOrFail($id);

        $validated = $request->validate([
            'name' => [
                'required',
                'string',
                'max:100',
            ],

            'type' => [
                'required',
                'in:cash,bank,e-wallet',
            ],

            'initial_balance' => [
                'required',
                'integer',
                'min:0',
                'max:999999999999999',
            ],

            'color' => [
                'nullable',
                'regex:/^#[0-9A-Fa-f]{6}$/',
            ],

            'description' => [
                'nullable',
                'string',
                'max:500',
            ],

            'is_active' => [
                'sometimes',
                'boolean',
            ],
        ]);

        DB::transaction(function () use ($wallet, $validated) {
            $wallet->update($validated);
        });

        return back()->with(
            'success',
            'Dompet berhasil diperbarui.'
        );
    }

    /**
     * Menghapus dompet.
     */
    public function destroy(Request $request, $id)
    {
        $wallet = $request->user()
            ->wallets()
            ->findOrFail($id);

        if (
            $wallet->transactions()->exists()
            || $wallet->debtPayments()->exists()
            || $wallet->recurringTransactions()->exists()
        ) {
            return back()->withErrors([
                'wallet' => 'Dompet tidak bisa dihapus karena masih digunakan oleh transaksi, pembayaran utang, atau transaksi rutin.',
            ]);
        }

        DB::transaction(function () use ($wallet) {
            $wallet->delete();
        });

        return back()->with(
            'success',
            'Dompet berhasil dihapus.'
        );
    }
}