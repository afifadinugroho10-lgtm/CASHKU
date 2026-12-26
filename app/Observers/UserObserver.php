<?php

namespace App\Observers;

use App\Models\User;

class UserObserver
{
    public function created(User $user): void
    {
        $categories = [
            ['name' => 'Gaji', 'type' => 'income', 'icon' => 'briefcase', 'color' => '#22C58B'],
            ['name' => 'Freelance', 'type' => 'income', 'icon' => 'laptop', 'color' => '#635BDB'],
            ['name' => 'Investasi', 'type' => 'income', 'icon' => 'chart', 'color' => '#3B82F6'],
            ['name' => 'Makanan', 'type' => 'expense', 'icon' => 'utensils', 'color' => '#F59E0B'],
            ['name' => 'Transportasi', 'type' => 'expense', 'icon' => 'car', 'color' => '#3B82F6'],
            ['name' => 'Belanja', 'type' => 'expense', 'icon' => 'shopping-bag', 'color' => '#EC4899'],
            ['name' => 'Tagihan', 'type' => 'expense', 'icon' => 'receipt', 'color' => '#EF4444'],
            ['name' => 'Hiburan', 'type' => 'expense', 'icon' => 'gamepad', 'color' => '#8B5CF6'],
        ];

        $user->categories()->createMany($categories);

        $user->wallets()->create([
            'name' => 'Dompet Utama',
            'type' => 'cash',
            'initial_balance' => 0,
            'color' => '#635BDB',
        ]);
    }
}
