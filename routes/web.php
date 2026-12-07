<?php

use App\Http\Controllers\Admin\AdminDashboardController;
use App\Http\Controllers\Admin\AdminVisitController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MedicalVisitController;
use App\Http\Controllers\PetController;
use App\Http\Controllers\UserDashboardController;
use App\Http\Controllers\VeterinarianController;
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

    Route::resource('pets', PetController::class)->except(['show']);
    Route::get('/veterinarians', [VeterinarianController::class, 'index'])->name('veterinarians.index');
    Route::get('/visits', [MedicalVisitController::class, 'index'])->name('visits.index');
    Route::get('/visits/{visit}', [MedicalVisitController::class, 'show'])->name('visits.show');
});

// Admin-only routes — requires authentication AND is_admin === true
Route::prefix('admin')
    ->middleware(['auth', 'admin'])
    ->name('admin.')
    ->group(function () {
        Route::get('/dashboard', AdminDashboardController::class)->name('dashboard');
        Route::get('/visits/create', [AdminVisitController::class, 'create'])->name('visits.create');
        Route::post('/visits', [AdminVisitController::class, 'store'])->name('visits.store');
        Route::get('/visits/{visit}/edit', [AdminVisitController::class, 'edit'])->name('visits.edit');
        Route::put('/visits/{visit}', [AdminVisitController::class, 'update'])->name('visits.update');
        Route::patch('/visits/{visit}', [AdminVisitController::class, 'update']);
        Route::patch('/visits/{visit}/payment-status', [AdminVisitController::class, 'updatePaymentStatus'])
            ->name('visits.payment-status');
    });

require __DIR__.'/auth.php';
require __DIR__.'/settings.php';
