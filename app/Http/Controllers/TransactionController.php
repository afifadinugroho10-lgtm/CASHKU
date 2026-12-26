<?php

namespace App\Http\Controllers;

use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class TransactionController extends Controller
{
    /**
     * Menampilkan daftar transaksi pengguna.
     */
    public function index(Request $request)
    {
        $user = $request->user();

        $query = $user->transactions()
            ->with([
                'wallet:id,name',
                'category:id,name,color,icon',
            ]);

        // Filter jenis transaksi.
        if (in_array($request->type, ['income', 'expense'], true)) {
            $query->where('type', $request->type);
        }

        // Pencarian transaksi.
        if ($request->filled('search')) {
            $search = $request->search;

            $query->where(function ($q) use ($search) {
                $q->where('title', 'like', "%{$search}%")
                    ->orWhere('description', 'like', "%{$search}%")
                    ->orWhereHas('category', function ($categoryQuery) use ($search) {
                        $categoryQuery->where('name', 'like', "%{$search}%");
                    })
                    ->orWhereHas('wallet', function ($walletQuery) use ($search) {
                        $walletQuery->where('name', 'like', "%{$search}%");
                    });
            });
        }

        $transactions = $query
            ->latest('transaction_date')
            ->latest('id')
            ->paginate(10)
            ->withQueryString();

        return Inertia::render('Transactions/Index', [
            'transactions' => $transactions,

            'wallets' => $user->wallets()
                ->where('is_active', true)
                ->orderBy('name')
                ->get(['id', 'name']),

            'categories' => $user->categories()
                ->orderBy('name')
                ->get(['id', 'name', 'type', 'color', 'icon']),

            'filters' => $request->only(['type', 'search']),
        ]);
    }

    /**
     * Menyimpan transaksi baru.
     */
    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $this->validateTransaction(
            $request,
            $user->id
        );

        $this->validateCategoryType(
            $user->id,
            $validated['category_id'] ?? null,
            $validated['type']
        );

        DB::transaction(function () use ($user, $validated) {
            $user->transactions()->create($validated);
        });

        return redirect()
            ->route('transactions.index')
            ->with('success', 'Transaksi berhasil disimpan.');
    }

    /**
     * Memperbarui transaksi.
     */
    public function update(
        Request $request,
        Transaction $transaction
    ) {
        $user = $request->user();

        abort_unless(
            (int) $transaction->user_id === (int) $user->id,
            404
        );

        $validated = $this->validateTransaction(
            $request,
            $user->id
        );

        $this->validateCategoryType(
            $user->id,
            $validated['category_id'] ?? null,
            $validated['type']
        );

        DB::transaction(function () use ($transaction, $validated) {
            $transaction->update($validated);
        });

        return redirect()
            ->route('transactions.index')
            ->with('success', 'Transaksi berhasil diperbarui.');
    }

    /**
     * Menghapus transaksi.
     */
    public function destroy(
        Request $request,
        Transaction $transaction
    ) {
        abort_unless(
            (int) $transaction->user_id === (int) $request->user()->id,
            404
        );

        DB::transaction(function () use ($transaction) {
            $transaction->delete();
        });

        return redirect()
            ->route('transactions.index')
            ->with('success', 'Transaksi berhasil dihapus.');
    }

    /**
     * Validasi data transaksi.
     */
    private function validateTransaction(
        Request $request,
        int $userId
    ): array {
        $today = now('Asia/Jakarta')->toDateString();

        return $request->validate([
            'wallet_id' => [
                'required',
                Rule::exists('wallets', 'id')
                    ->where('user_id', $userId)
                    ->where('is_active', true),
            ],

            'category_id' => [
                'nullable',
                Rule::exists('categories', 'id')
                    ->where('user_id', $userId),
            ],

            'type' => [
                'required',
                Rule::in(['income', 'expense']),
            ],

            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],

            'title' => [
                'required',
                'string',
                'max:150',
            ],

            'description' => [
                'nullable',
                'string',
                'max:1000',
            ],

            'transaction_date' => [
                'required',
                'date',
                'before_or_equal:' . $today,
            ],
        ]);
    }

    /**
     * Memastikan kategori sesuai jenis transaksi.
     */
    private function validateCategoryType(
        int $userId,
        ?int $categoryId,
        string $type
    ): void {
        if (!$categoryId) {
            return;
        }

        $category = Category::query()
            ->where('user_id', $userId)
            ->findOrFail($categoryId);

        if ($category->type !== $type) {
            throw ValidationException::withMessages([
                'category_id' => 'Kategori tidak sesuai dengan jenis transaksi.',
            ]);
        }
    }
}