
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->string('currency', 10)->default('IDR');
            $table->string('date_format', 20)->default('d/m/Y');
            $table->string('timezone', 50)->default('Asia/Jakarta');
            $table->string('language', 5)->default('id');
            $table->boolean('notifications_enabled')->default(true);
        });
    }

    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            $table->dropColumn([
                'currency',
                'date_format',
                'timezone',
                'language',
                'notifications_enabled',
            ]);
        });
    }
};
