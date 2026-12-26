
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('recurring_transactions', function (Blueprint $table) {
            $table->id();

            $table->foreignId('user_id')
                ->constrained()
                ->cascadeOnDelete();

            $table->foreignId('wallet_id')
                ->constrained()
                ->restrictOnDelete();

            $table->foreignId('category_id')
                ->nullable()
                ->constrained()
                ->nullOnDelete();

            $table->enum('type', ['income', 'expense']);

            $table->string('title', 150);
            $table->unsignedBigInteger('amount');

            $table->enum('frequency', [
                'daily',
                'weekly',
                'monthly',
                'yearly',
            ]);

            $table->date('start_date');
            $table->date('next_date');
            $table->date('end_date')->nullable();

            $table->text('description')->nullable();

            $table->boolean('is_active')->default(true);

            $table->timestamp('last_processed_at')->nullable();

            $table->timestamps();

            $table->index(['user_id', 'is_active', 'next_date']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('recurring_transactions');
    }
};
