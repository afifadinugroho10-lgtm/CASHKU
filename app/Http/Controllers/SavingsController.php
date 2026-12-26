<?php

namespace App\Http\Controllers;

use App\Models\SavingsGoal;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class SavingsController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();

        $goals = $user->savingsGoals()
            ->orderByRaw('target_date IS NULL')
            ->orderBy('target_date')
            ->orderByDesc('created_at')
            ->get()
            ->map(function ($goal) {
                $goal->progress = $goal->target_amount > 0
                    ? round(
                        ($goal->current_amount / $goal->target_amount) * 100,
                        1
                    )
                    : 0;

                $goal->remaining_amount = max(
                    0,
                    $goal->target_amount - $goal->current_amount
                );

                $goal->is_completed =
                    $goal->current_amount >= $goal->target_amount;

                return $goal;
            });

        return Inertia::render('Savings/Index', [
            'goals' => $goals,
            'summary' => [
                'total_target' => (int) $goals->sum('target_amount'),
                'total_saved' => (int) $goals->sum('current_amount'),
                'total_remaining' => (int) $goals->sum('remaining_amount'),
                'total_goals' => $goals->count(),
                'completed_goals' => $goals
                    ->where('is_completed', true)
                    ->count(),
            ],
        ]);
    }

    public function store(Request $request)
    {
        $user = $request->user();

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'target_amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'current_amount' => [
                'nullable',
                'integer',
                'min:0',
                'max:999999999999999',
            ],
            'target_date' => [
                'nullable',
                'date',
                'after_or_equal:today',
            ],
            'icon' => ['nullable', 'string', 'max:100'],
            'color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        $currentAmount = (int) ($validated['current_amount'] ?? 0);

        if ($currentAmount > $validated['target_amount']) {
            return back()->withErrors([
                'current_amount' => 'Jumlah tabungan tidak boleh melebihi target.',
            ]);
        }

        DB::transaction(function () use ($user, $validated, $currentAmount) {
            $user->savingsGoals()->create([
                'name' => $validated['name'],
                'target_amount' => $validated['target_amount'],
                'current_amount' => $currentAmount,
                'target_date' => $validated['target_date'] ?? null,
                'icon' => $validated['icon'] ?? null,
                'color' => $validated['color'] ?? null,
                'description' => $validated['description'] ?? null,
            ]);
        });

        return back()->with('success', 'Target tabungan berhasil ditambahkan.');
    }

    public function update(Request $request, $id)
    {
        $user = $request->user();

        $goal = $user->savingsGoals()->findOrFail($id);

        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'target_amount' => [
                'required',
                'integer',
                'min:1',
                'max:999999999999999',
            ],
            'current_amount' => [
                'required',
                'integer',
                'min:0',
                'max:999999999999999',
            ],
            'target_date' => [
                'nullable',
                'date',
                'after_or_equal:today',
            ],
            'icon' => ['nullable', 'string', 'max:100'],
            'color' => ['nullable', 'regex:/^#[0-9A-Fa-f]{6}$/'],
            'description' => ['nullable', 'string', 'max:1000'],
        ]);

        if ($validated['current_amount'] > $validated['target_amount']) {
            return back()->withErrors([
                'current_amount' => 'Jumlah tabungan tidak boleh melebihi target.',
            ]);
        }

        DB::transaction(function () use ($goal, $validated) {
            $goal->update($validated);
        });

        return back()->with('success', 'Target tabungan berhasil diperbarui.');
    }

    public function destroy(Request $request, $id)
    {
        $goal = $request->user()
            ->savingsGoals()
            ->findOrFail($id);

        DB::transaction(function () use ($goal) {
            $goal->delete();
        });

        return back()->with('success', 'Target tabungan berhasil dihapus.');
    }
}
