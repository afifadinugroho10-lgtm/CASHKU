<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Debt extends Model
{
    protected $fillable = [
        'user_id',
        'type',
        'person_name',
        'title',
        'amount',
        'paid_amount',
        'due_date',
        'description',
    ];

    protected function casts(): array
    {
        return [
            'amount' => 'integer',
            'paid_amount' => 'integer',
            'due_date' => 'date',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function payments(): HasMany
    {
        return $this->hasMany(DebtPayment::class)
            ->orderByDesc('payment_date')
            ->orderByDesc('id');
    }

    public function getRemainingAmountAttribute(): int
    {
        return max(0, $this->amount - $this->paid_amount);
    }

    public function getStatusAttribute(): string
    {
        if ($this->paid_amount >= $this->amount) {
            return 'paid';
        }

        if ($this->paid_amount > 0) {
            return 'partial';
        }

        if ($this->due_date && $this->due_date->isBefore(today())) {
            return 'overdue';
        }

        return 'unpaid';
    }
}
