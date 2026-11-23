<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminVisitController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MedicalVisitController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\UserDashboardController;
use Illuminate\Support\Facades\Route;

// Public landing page — no auth required
Route::get('/', HomeController::class)->name('home');

Route::middleware('auth')->group(function () {
    // Smart dashboard: admins go to /admin/dashboard, users get their own view
    Route::get('/dashboard', function () {
        if (auth()->user()->is_admin) {
            return redirect()->route('admin.dashboard');
        }
        return app(UserDashboardController::class)(request());
    })->name('dashboard');

    Route::resource('pets', PetController::class)->except(['show', 'destroy']);
    Route::resource('visits', MedicalVisitController::class)->except(['show', 'destroy']);
});

// Admin-only routes — requires authentication AND is_admin === true
Route::prefix('admin')
    ->middleware(['auth', 'admin'])
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');
        Route::get('/visits/create', [AdminVisitController::class, 'create'])->name('visits.create');
        Route::post('/visits', [AdminVisitController::class, 'store'])->name('visits.store');
        Route::patch('/visits/{visit}/payment-status', [AdminVisitController::class, 'updatePaymentStatus'])
            ->name('visits.payment-status');
    });

require __DIR__.'/auth.php';