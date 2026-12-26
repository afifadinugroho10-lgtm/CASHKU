<?php

namespace App\Console\Commands;

use App\Models\RecurringTransaction;
use Carbon\Carbon;
use Illuminate\Console\Attributes\Description;
use Illuminate\Console\Attributes\Signature;
use Illuminate\Console\Command;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Throwable;

#[Signature('app:process-recurring-transactions')]
#[Description('Memproses transaksi berulang yang sudah jatuh tempo.')]
class ProcessRecurringTransactions extends Command
{
    private const MAX_PERIODS_PER_RUN = 500;

    public function handle(): int
    {
        $today = today('Asia/Jakarta')->toDateString();

        $processed = 0;
        $failed = 0;
        $skipped = 0;

        RecurringTransaction::query()
            ->where('is_active', true)
            ->whereDate('next_date', '<=', $today)
            ->orderBy('id')
            ->chunkById(100, function ($items) use (
                &$processed,
                &$failed,
                &$skipped,
                $today
            ) {
                foreach ($items as $item) {
                    try {
                        $result = DB::transaction(function () use (
                            $item,
                            $today
                        ) {
                            $recurring = RecurringTransaction::query()
                                ->whereKey($item->id)
                                ->lockForUpdate()
                                ->first();

                            if (
                                !$recurring ||
                                !$recurring->is_active ||
                                $recurring->next_date->toDateString() > $today
                            ) {
                                return [
                                    'processed' => 0,
                                    'skipped' => 1,
                                ];
                            }

                            $user = $recurring->user;

                            if (!$user) {
                                throw new RuntimeException(
                                    'Pengguna jadwal tidak ditemukan.'
                                );
                            }

                            $wallet = $user->wallets()
                                ->whereKey($recurring->wallet_id)
                                ->first();

                            if (!$wallet || !$wallet->is_active) {
                                $recurring->update([
                                    'is_active' => false,
                                ]);

                                return [
                                    'processed' => 0,
                                    'skipped' => 1,
                                ];
                            }

                            if (!in_array(
                                $recurring->frequency,
                                ['daily', 'weekly', 'monthly', 'yearly'],
                                true
                            )) {
                                throw new RuntimeException(
                                    'Frekuensi transaksi tidak valid.'
                                );
                            }

                            $category = $recurring->category;
                            $categoryId = null;

                            if ($category) {
                                if (
                                    (int) $category->user_id !==
                                        (int) $recurring->user_id ||
                                    $category->type !== $recurring->type
                                ) {
                                    throw new RuntimeException(
                                        'Kategori jadwal tidak valid.'
                                    );
                                }

                                $categoryId = $category->id;
                            }

                            $processedCount = 0;
                            $iterations = 0;

                            while (
                                $recurring->next_date->toDateString() <= $today
                                && $iterations < self::MAX_PERIODS_PER_RUN
                            ) {
                                $iterations++;

                                $scheduledDate = Carbon::parse(
                                    $recurring->next_date->toDateString(),
                                    'Asia/Jakarta'
                                );

                                if (
                                    $recurring->end_date &&
                                    $scheduledDate->gt($recurring->end_date)
                                ) {
                                    $recurring->update([
                                        'is_active' => false,
                                    ]);

                                    break;
                                }

                                $transactionDate = $scheduledDate
                                    ->toDateString();

                                $existingTransaction = $user->transactions()
                                    ->where(
                                        'recurring_transaction_id',
                                        $recurring->id
                                    )
                                    ->whereDate(
                                        'transaction_date',
                                        $transactionDate
                                    )
                                    ->exists();

                                if (!$existingTransaction) {
                                    try {
                                        $user->transactions()->create([
                                            'wallet_id' => $wallet->id,
                                            'category_id' => $categoryId,
                                            'recurring_transaction_id' => $recurring->id,
                                            'type' => $recurring->type,
                                            'amount' => $recurring->amount,
                                            'title' => $recurring->title,
                                            'description' => $recurring->description,
                                            'transaction_date' => $transactionDate,
                                        ]);

                                        $processedCount++;
                                    } catch (UniqueConstraintViolationException) {
                                        // Sudah tercatat oleh unique index DB.
                                    }
                                }

                                $nextDate = match ($recurring->frequency) {
                                    'daily' => $scheduledDate->copy()->addDay(),
                                    'weekly' => $scheduledDate->copy()->addWeek(),
                                    'monthly' => $scheduledDate->copy()->addMonthNoOverflow(),
                                    'yearly' => $scheduledDate->copy()->addYearNoOverflow(),
                                };

                                $updates = [
                                    'last_processed_at' => now('Asia/Jakarta'),
                                    'next_date' => $nextDate->toDateString(),
                                ];

                                if (
                                    $recurring->end_date &&
                                    $nextDate->gt($recurring->end_date)
                                ) {
                                    $updates['is_active'] = false;
                                }

                                $recurring->update($updates);
                                $recurring->forceFill([
                                    'next_date' => $nextDate,
                                    'is_active' => $updates['is_active'] ?? $recurring->is_active,
                                ]);
                            }

                            return [
                                'processed' => $processedCount,
                                'skipped' => 0,
                            ];
                        });

                        $processed += $result['processed'];
                        $skipped += $result['skipped'];
                    } catch (Throwable $exception) {
                        $failed++;

                        report($exception);

                        $this->error(
                            "Gagal memproses jadwal ID {$item->id}."
                        );
                    }
                }
            });

        $this->info(
            "Transaksi berhasil diproses: {$processed}"
        );

        if ($skipped > 0) {
            $this->warn("Jadwal dilewati: {$skipped}");
        }

        if ($failed > 0) {
            $this->error("Jadwal gagal diproses: {$failed}");
        }

        return $failed > 0
            ? self::FAILURE
            : self::SUCCESS;
    }
}