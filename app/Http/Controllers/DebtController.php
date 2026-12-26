<?php

namespace App\Http\Controllers;

use App\Models\Debt;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class DebtController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $debts = $user->debts()
            ->with([
                'payments.wallet:id,name',
                'payments.transaction:id,title',
            ])
            ->orderByRaw('due_date IS NULL')
            ->orderBy('due_date')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($debt) {
                return [
                    'id' => $debt->id,
                    'type' => $debt->type,
                    'person_name' => $debt->person_name,
                    'title' => $debt->title,
                    'amount' => (int) $debt->amount,
                    'paid_amount' => (int) $debt->paid_amount,
                    'remaining_amount' => $debt->remaining_amount,
                    'due_date' => $debt->due_date?->toDateString(),
                    'description' => $debt->description,
                    'status' => $debt->status,
                    'created_at' => $debt->created_at,

                    'payments' => $debt->payments->map(fn ($payment) => [
                        'id' => $payment->id,
                        'amount' => (int) $payment->amount,
                        'payment_date' => $payment->payment_date->toDateString(),
                        'description' => $payment->description,
                        'wallet' => $payment->wallet?->name,
                    ])->values(),
                ];
            });

        return Inertia::render('Debts/Index', [
            'debts' => $debts,

            'wallets' => $user->wallets()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),

            'summary' => [
                'total_debt' => (int) $debts
                    ->where('type', 'debt')
                    ->sum('remaining_amount'),

                'total_receivable' => (int) $debts
                    ->where('type', 'receivable')
                    ->sum('remaining_amount'),

                'total_paid' => (int) $debts->sum('paid_amount'),

                'total_records' => $debts->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'type' => ['required', 'in:debt,receivable'],
            'person_name' => ['required', 'string', 'max:150'],
            'title' => ['required', 'string', 'max:150'],
            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'due_date' => ['nullable', 'date'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $user->debts()->create([
            ...$validated,
            'paid_amount' => 0,
        ]);

        return back()->with(
            'success',
            'Data utang/piutang berhasil ditambahkan.'
        );
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        $validated = $request->validate([
            'type' => ['required', 'in:debt,receivable'],
            'person_name' => ['required', 'string', 'max:150'],
            'title' => ['required', 'string', 'max:150'],
            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'due_date' => ['nullable', 'date'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($user, $id, $validated) {
            $debt = $user->debts()
                ->lockForUpdate()
                ->findOrFail($id);

            if ($validated['amount'] < $debt->paid_amount) {
                throw ValidationException::withMessages([
                    'amount' => 'Nominal awal tidak boleh lebih kecil dari jumlah yang sudah dibayar.',
                ]);
            }

            if (
                $validated['type'] !== $debt->type &&
                $debt->payments()->exists()
            ) {
                throw ValidationException::withMessages([
                    'type' => 'Jenis utang/piutang tidak dapat diubah setelah memiliki riwayat pembayaran.',
                ]);
            }

            $debt->update($validated);
        });

        return back()->with(
            'success',
            'Data utang/piutang berhasil diperbarui.'
        );
    }

    public function payment(Request $request, $id)
    {
        $user = $request->user();

        $validated = $request->validate([
            'wallet_id' => ['required', 'integer'],
            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'payment_date' => [
                'required',
                'date',
                'before_or_equal:' . today('Asia/Jakarta')->toDateString(),
            ],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        DB::transaction(function () use ($user, $id, $validated) {
            $debt = $user->debts()
                ->lockForUpdate()
                ->findOrFail($id);

            $wallet = $user->wallets()
                ->where('is_active', true)
                ->lockForUpdate()
                ->find($validated['wallet_id']);

            if (!$wallet) {
                throw ValidationException::withMessages([
                    'wallet_id' => 'Dompet tidak valid atau sedang nonaktif.',
                ]);
            }

            $remaining = $debt->amount - $debt->paid_amount;

            if ($validated['amount'] > $remaining) {
                throw ValidationException::withMessages([
                    'amount' => 'Pembayaran melebihi sisa utang/piutang.',
                ]);
            }

            $transactionType = $debt->type === 'debt'
                ? 'expense'
                : 'income';

            $transactionTitle = substr(
                ($debt->type === 'debt'
                    ? 'Pembayaran utang: '
                    : 'Penerimaan piutang: ') . $debt->title,
                0,
                150
            );

            $transaction = $user->transactions()->create([
                'wallet_id' => $wallet->id,
                'category_id' => null,
                'type' => $transactionType,
                'amount' => $validated['amount'],
                'title' => $transactionTitle,
                'description' => $validated['description'] ?? null,
                'transaction_date' => $validated['payment_date'],
            ]);

            $debt->payments()->create([
                'user_id' => $user->id,
                'wallet_id' => $wallet->id,
                'transaction_id' => $transaction->id,
                'amount' => $validated['amount'],
                'payment_date' => $validated['payment_date'],
                'description' => $validated['description'] ?? null,
            ]);

            $debt->increment('paid_amount', $validated['amount']);
        });

        return back()->with(
            'success',
            'Pembayaran berhasil dicatat dan transaksi keuangan telah dibuat.'
        );
    }

    public function destroy(Request $request, $id)
    {
        $user = $request->user();

        DB::transaction(function () use ($user, $id) {
            $debt = $user->debts()
                ->lockForUpdate()
                ->findOrFail($id);

            $payments = $debt->payments()
                ->lockForUpdate()
                ->get();

            foreach ($payments as $payment) {
                if ($payment->transaction_id) {
                    $user->transactions()
                        ->whereKey($payment->transaction_id)
                        ->delete();
                }
            }

            $debt->delete();
        });

        return back()->with(
            'success',
            'Data utang/piutang beserta riwayat pembayarannya berhasil dihapus.'
        );
    }
}
