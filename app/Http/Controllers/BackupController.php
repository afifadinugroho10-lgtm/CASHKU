<?php

namespace App\Http\Controllers;

use App\Models\Budget;
use App\Models\Category;
use App\Models\Debt;
use App\Models\RecurringTransaction;
use App\Models\SavingsGoal;
use App\Models\Transaction;
use App\Models\Wallet;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Response;

class BackupController extends Controller
{
    public function download(Request $request)
    {
        $user = $request->user();

        // Ambil seluruh data milik pengguna yang sedang login.
        $backup = [
            'application' => 'CASHKU',
            'backup_version' => 1,
            'generated_at' => now('Asia/Jakarta')->toIso8601String(),

            'user' => [
                'name' => $user->name,
                'email' => $user->email,
            ],

            'data' => [
                'wallets' => Wallet::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'categories' => Category::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'transactions' => Transaction::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'budgets' => Budget::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'savings_goals' => SavingsGoal::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'debts' => Debt::where('user_id', $user->id)
                    ->get()
                    ->toArray(),

                'recurring_transactions' => RecurringTransaction::where('user_id', $user->id)
                    ->get()
                    ->toArray(),
            ],
        ];

        $filename = 'cashku-backup-' . now('Asia/Jakarta')->format('Y-m-d-His') . '.json';

        return Response::streamDownload(function () use ($backup) {
            echo json_encode(
                $backup,
                JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_INVALID_UTF8_SUBSTITUTE
            );
        }, $filename, [
            'Content-Type' => 'application/json; charset=UTF-8',
            'Cache-Control' => 'no-store, private',
        ]);
    }
}
