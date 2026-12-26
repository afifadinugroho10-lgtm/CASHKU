<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class BudgetController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $month = (int) $request->input(
            'month',
            now('Asia/Jakarta')->month
        );

        $year = (int) $request->input(
            'year',
            now('Asia/Jakarta')->year
        );

        $budgets = Budget::query()
            ->where('user_id', $user->id)
            ->where('year', $year)
            ->where(function ($query) use ($month) {
                $query->where(function ($q) use ($month) {
                    $q->where('period', 'monthly')
                        ->where('month', $month);
                })->orWhere(function ($q) {
                    $q->where('period', 'yearly');
                });
            })
            ->with('category:id,name,icon,color,type')
            ->orderBy('period')
            ->orderBy('created_at')
            ->get()
            ->map(function ($budget) use ($user) {
                if ($budget->period === 'yearly') {
                    $startDate = sprintf('%04d-01-01', $budget->year);
                    $endDate = sprintf('%04d-12-31', $budget->year);
                } else {
                    $startDate = sprintf(
                        '%04d-%02d-01',
                        $budget->year,
                        $budget->month
                    );

                    $endDate = date(
                        'Y-m-t',
                        strtotime($startDate)
                    );
                }

                $spent = Transaction::query()
                    ->where('user_id', $user->id)
                    ->where('category_id', $budget->category_id)
                    ->where('type', 'expense')
                    ->whereBetween('transaction_date', [
                        $startDate,
                        $endDate,
                    ])
                    ->sum('amount');

                $budget->spent = (int) $spent;
                $budget->percentage = $budget->amount > 0
                    ? round(($spent / $budget->amount) * 100, 1)
                    : 0;

                return $budget;
            });

        $categories = $user->categories()
            ->where('type', 'expense')
            ->orderBy('name')
            ->get(['id', 'name', 'icon', 'color', 'type']);

        return Inertia::render('Budgets/Index', [
            'budgets' => $budgets,
            'categories' => $categories,
            'summary' => [
                'total_budget' => (int) $budgets->sum('amount'),
                'total_spent' => (int) $budgets->sum('spent'),
            ],
            'filters' => [
                'month' => $month,
                'year' => $year,
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'category_id' => ['required', 'integer'],
            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'period' => ['required', 'in:monthly,yearly'],
            'month' => ['nullable', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'between:2000,2100'],
        ]);

        $category = Category::query()
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->find($validated['category_id']);

        if (!$category) {
            return back()->withErrors([
                'category_id' => 'Kategori pengeluaran tidak valid.',
            ]);
        }

        if ($validated['period'] === 'monthly' && empty($validated['month'])) {
            return back()->withErrors([
                'month' => 'Bulan wajib dipilih untuk anggaran bulanan.',
            ]);
        }

        $month = $validated['period'] === 'monthly'
            ? (int) $validated['month']
            : null;

        $duplicate = Budget::query()
            ->where('user_id', $user->id)
            ->where('category_id', $category->id)
            ->where('period', $validated['period'])
            ->where('year', $validated['year'])
            ->when(
                $month === null,
                fn ($query) => $query->whereNull('month'),
                fn ($query) => $query->where('month', $month)
            )
            ->exists();

        if ($duplicate) {
            return back()->withErrors([
                'category_id' => 'Anggaran untuk kategori dan periode tersebut sudah tersedia.',
            ]);
        }

        DB::transaction(function () use ($user, $validated, $month) {
            Budget::create([
                'user_id' => $user->id,
                'category_id' => $validated['category_id'],
                'amount' => $validated['amount'],
                'period' => $validated['period'],
                'month' => $month,
                'year' => $validated['year'],
            ]);
        });

        return back()->with('success', 'Anggaran berhasil ditambahkan.');
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        $budget = Budget::query()
            ->where('user_id', $user->id)
            ->findOrFail($id);

        $validated = $request->validate([
            'category_id' => ['required', 'integer'],
            'amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'period' => ['required', 'in:monthly,yearly'],
            'month' => ['nullable', 'integer', 'between:1,12'],
            'year' => ['required', 'integer', 'between:2000,2100'],
        ]);

        $category = Category::query()
            ->where('user_id', $user->id)
            ->where('type', 'expense')
            ->find($validated['category_id']);

        if (!$category) {
            return back()->withErrors([
                'category_id' => 'Kategori pengeluaran tidak valid.',
            ]);
        }

        if ($validated['period'] === 'monthly' && empty($validated['month'])) {
            return back()->withErrors([
                'month' => 'Bulan wajib dipilih untuk anggaran bulanan.',
            ]);
        }

        $month = $validated['period'] === 'monthly'
            ? (int) $validated['month']
            : null;

        $duplicate = Budget::query()
            ->where('user_id', $user->id)
            ->where('category_id', $category->id)
            ->where('period', $validated['period'])
            ->where('year', $validated['year'])
            ->where('id', '!=', $budget->id)
            ->when(
                $month === null,
                fn ($query) => $query->whereNull('month'),
                fn ($query) => $query->where('month', $month)
            )
            ->exists();

        if ($duplicate) {
            return back()->withErrors([
                'category_id' => 'Anggaran untuk kategori dan periode tersebut sudah tersedia.',
            ]);
        }

        DB::transaction(function () use ($budget, $validated, $month) {
            $budget->update([
                'category_id' => $validated['category_id'],
                'amount' => $validated['amount'],
                'period' => $validated['period'],
                'month' => $month,
                'year' => $validated['year'],
            ]);
        });

        return back()->with('success', 'Anggaran berhasil diperbarui.');
    }

    public function destroy(Request $request, $id)
    {
        $budget = Budget::query()
            ->where('user_id', $request->user()->id)
            ->findOrFail($id);

        DB::transaction(function () use ($budget) {
            $budget->delete();
        });

        return back()->with('success', 'Anggaran berhasil dihapus.');
    }
}
