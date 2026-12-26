
<?php

use Illuminate\Support\Facades\Route;

use App\Http\Controllers\BackupController;
use App\Http\Controllers\BudgetController;
use App\Http\Controllers\CalendarController;
use App\Http\Controllers\CategoryController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DebtController;
use App\Http\Controllers\InsightController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\RecurringTransactionController;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\SavingsController;
use App\Http\Controllers\SettingsController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\WalletController;

Route::middleware('auth')->group(function () {

    // Dashboard
    Route::get('/', [DashboardController::class, 'index'])
        ->name('dashboard');

    // Transactions
    Route::get('/transactions', [TransactionController::class, 'index'])
        ->name('transactions.index');

    Route::post('/transactions', [TransactionController::class, 'store'])
        ->name('transactions.store');

    Route::put('/transactions/{transaction}', [TransactionController::class, 'update'])
        ->name('transactions.update');

    Route::delete('/transactions/{transaction}', [TransactionController::class, 'destroy'])
        ->name('transactions.destroy');

    // Wallets
    Route::get('/wallets', [WalletController::class, 'index'])
        ->name('wallets.index');

    Route::post('/wallets', [WalletController::class, 'store'])
        ->name('wallets.store');

    Route::put('/wallets/{id}', [WalletController::class, 'update'])
        ->name('wallets.update');

    Route::delete('/wallets/{id}', [WalletController::class, 'destroy'])
        ->name('wallets.destroy');

    // Categories
    Route::get('/categories', [CategoryController::class, 'index'])
        ->name('categories.index');

    Route::post('/categories', [CategoryController::class, 'store'])
        ->name('categories.store');

    Route::put('/categories/{id}', [CategoryController::class, 'update'])
        ->name('categories.update');

    Route::delete('/categories/{id}', [CategoryController::class, 'destroy'])
        ->name('categories.destroy');

    // Budgets
    Route::get('/budgets', [BudgetController::class, 'index'])
        ->name('budgets.index');

    Route::post('/budgets', [BudgetController::class, 'store'])
        ->name('budgets.store');

    Route::put('/budgets/{id}', [BudgetController::class, 'update'])
        ->name('budgets.update');

    Route::delete('/budgets/{id}', [BudgetController::class, 'destroy'])
        ->name('budgets.destroy');

    // Savings
    Route::get('/savings', [SavingsController::class, 'index'])
        ->name('savings.index');

    Route::post('/savings', [SavingsController::class, 'store'])
        ->name('savings.store');

    Route::put('/savings/{id}', [SavingsController::class, 'update'])
        ->name('savings.update');

    Route::delete('/savings/{id}', [SavingsController::class, 'destroy'])
        ->name('savings.destroy');

   // Reports
Route::get('/reports', [ReportController::class, 'index'])
    ->name('reports.index');

Route::get('/reports/export/pdf', [ReportController::class, 'exportPdf'])
    ->name('reports.export.pdf');

Route::get('/reports/export/excel', [ReportController::class, 'exportExcel'])
    ->name('reports.export.excel');

    // Debts
    Route::get('/debts', [DebtController::class, 'index'])
        ->name('debts.index');

    Route::post('/debts', [DebtController::class, 'store'])
        ->name('debts.store');

    Route::put('/debts/{id}', [DebtController::class, 'update'])
        ->name('debts.update');

    Route::post('/debts/{id}/payments', [DebtController::class, 'payment'])
        ->name('debts.payments');

    Route::delete('/debts/{id}', [DebtController::class, 'destroy'])
        ->name('debts.destroy');

    // Recurring Transactions
    Route::get('/recurring', [RecurringTransactionController::class, 'index'])
        ->name('recurring.index');

    Route::post('/recurring', [RecurringTransactionController::class, 'store'])
        ->name('recurring.store');

    Route::put('/recurring/{id}', [RecurringTransactionController::class, 'update'])
        ->name('recurring.update');

    Route::patch('/recurring/{id}/status', [RecurringTransactionController::class, 'toggleStatus'])
        ->name('recurring.status');

    Route::delete('/recurring/{id}', [RecurringTransactionController::class, 'destroy'])
        ->name('recurring.destroy');

    // Financial Calendar
    Route::get('/calendar', [CalendarController::class, 'index'])
        ->name('calendar.index');

    // Financial Insights
    Route::get('/insights', [InsightController::class, 'index'])
        ->name('insights.index');

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index'])
        ->name('notifications.index');

    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead'])
        ->name('notifications.read');

    Route::patch('/notifications/read-all', [NotificationController::class, 'markAllAsRead'])
        ->name('notifications.read-all');

    Route::delete('/notifications/clear-read', [NotificationController::class, 'clearRead'])
        ->name('notifications.clear-read');

    Route::delete('/notifications/{id}', [NotificationController::class, 'destroy'])
        ->name('notifications.destroy');

    // Settings
    Route::get('/settings', [SettingsController::class, 'index'])
        ->name('settings.index');

    Route::put('/settings/profile', [SettingsController::class, 'updateProfile'])
        ->name('settings.profile');

    Route::put('/settings/preferences', [SettingsController::class, 'updatePreferences'])
        ->name('settings.preferences');

    Route::put('/settings/password', [SettingsController::class, 'updatePassword'])
        ->name('settings.password');

    // Backup
    Route::get('/backup/download', [BackupController::class, 'download'])
        ->name('backup.download');

});
