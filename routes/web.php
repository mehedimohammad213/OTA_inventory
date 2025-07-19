<?php

use App\Http\Controllers\ProfileController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\ClientController;
use App\Http\Controllers\InvoiceController;
use App\Http\Controllers\VendorController;
use App\Http\Controllers\ServiceController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\AccountController;
use App\Http\Controllers\PDFController;
use App\Models\Account;

/*
|--------------------------------------------------------------------------
| Web Routes
|--------------------------------------------------------------------------
|
| Here is where you can register web routes for your application. These
| routes are loaded by the RouteServiceProvider within a group which
| contains the "web" middleware group. Now create something great!
|
*/

Route::get('/download-pdf', [PDFController::class, 'downloadPDF'])->name('download.pdf');
Route::get('/fetch-bookings', [ServiceController::class, 'fetchAndSaveBookings']);
Route::post('/api/fetch-bookings', [ServiceController::class, 'fetchAndSaveBookings']);
Route::get('/services', [ServiceController::class, 'index'])->name('service.index');
Route::get('/transactions', [PaymentController::class, 'index'])->name('payment.index');

Route::get('/api/client/{client}/services', [ServiceController::class, 'servicesByClient']);

Route::get('/', function () {
//    return Inertia::render('Welcome', [
//        'canLogin' => Route::has('login'),
//        'canRegister' => Route::has('register'),
//        'laravelVersion' => Application::VERSION,
//        'phpVersion' => PHP_VERSION,
//    ]);
    return redirect('login');
});

Route::middleware(['auth', 'verified'])->prefix('dashboard')->group(function () {
    Route::get('/', [DashboardController::class, 'index'])->name('dashboard');

    Route::prefix('client')->group(function () {
        Route::get('/', [ClientController::class, 'index'])->name('client.index');
        Route::get('/add', [ClientController::class, 'create'])->name('client.create');
        Route::post('/add', [ClientController::class, 'store'])->name('client.store');
        Route::get('/edit/{id}', [ClientController::class, 'edit'])->name('client.edit');
        Route::get('/statement/{id}', [ClientController::class, 'statement'])->name('client.statement');
        Route::patch('/edit/{id}', [ClientController::class, 'update'])->name('client.update');
        Route::delete('/delete', [ClientController::class, 'destroy'])->name('client.destroy');
    });

    Route::prefix('vendor')->group(function () {
        Route::get('/', [VendorController::class, 'index'])->name('vendor.index');
        Route::get('/add', [VendorController::class, 'create'])->name('vendor.create');
        Route::post('/add', [VendorController::class, 'store'])->name('vendor.store');
        Route::get('/edit/{id}', [VendorController::class, 'edit'])->name('vendor.edit');
        Route::get('/statement/{id}', [VendorController::class, 'statement'])->name('vendor.statement');
        Route::patch('/edit/{id}', [VendorController::class, 'update'])->name('vendor.update');
        Route::delete('/delete', [VendorController::class, 'destroy'])->name('vendor.destroy');
    });

    Route::prefix('account')->group(function () {
        Route::get('/', [AccountController::class, 'index'])->name('account.index');
        Route::get('/add', [AccountController::class, 'create'])->name('account.create');
        Route::post('/add', [AccountController::class, 'store'])->name('account.store');
        Route::get('/edit/{id}', [AccountController::class, 'edit'])->name('account.edit');
        Route::get('/statement/{id}', [AccountController::class, 'statement'])->name('account.statement');
        Route::patch('/edit/{id}', [AccountController::class, 'update'])->name('account.update');
        Route::delete('/delete', [AccountController::class, 'destroy'])->name('account.destroy');
    });

    Route::prefix('service')->group(function () {
        Route::get('/', [ServiceController::class, 'index'])->name('service.index');
        Route::get('/add', [ServiceController::class, 'create'])->name('service.create');
        Route::post('/add', [ServiceController::class, 'store'])->name('service.store');
        Route::get('/edit/{id}', [ServiceController::class, 'edit'])->name('service.edit');
        Route::patch('/edit/{id}', [ServiceController::class, 'update'])->name('service.update');
        Route::delete('/delete', [ServiceController::class, 'destroy'])->name('service.destroy');
        Route::patch('/approve', [ServiceController::class, 'approve'])->name('service.approve');
        Route::patch('/reject', [ServiceController::class, 'reject'])->name('service.reject');
        Route::patch('/change_status', [ServiceController::class, 'change_status'])->name('service.change_status');
        Route::get('/export', [ServiceController::class, 'export'])->name('service.export');
    });

    Route::prefix('payment')->group(function () {
        Route::get('/', [PaymentController::class, 'index'])->name('payment.index');
        Route::get('/add', [PaymentController::class, 'create'])->name('payment.create');
        Route::post('/add', [PaymentController::class, 'store'])->name('payment.store');
        Route::get('/edit/{id}', [PaymentController::class, 'edit'])->name('payment.edit');
        Route::patch('/edit/{id}', [PaymentController::class, 'update'])->name('payment.update');
        Route::delete('/delete', [PaymentController::class, 'destroy'])->name('payment.destroy');
    });

        Route::prefix('invoice')->group(function () {
        Route::get('/', [InvoiceController::class, 'index'])->name('invoice.index');
        Route::get('/add', [InvoiceController::class, 'create'])->name('invoice.create');
        Route::post('/add', [InvoiceController::class, 'store'])->name('invoice.store');
        Route::get('/edit/{id}', [InvoiceController::class, 'edit'])->name('invoice.edit');
        Route::get('/statement/{id}', [InvoiceController::class, 'statement'])->name('invoice.statement');
        Route::patch('/edit/{id}', [InvoiceController::class, 'update'])->name('invoice.update');
        Route::delete('/delete', [InvoiceController::class, 'destroy'])->name('invoice.destroy');
    });
});

    Route::prefix('service')->group(function () {
        Route::get('/status/{id}', [ServiceController::class, 'status'])->name('service.status');
    });

Route::middleware('auth')->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
    Route::delete('/profile', [ProfileController::class, 'destroy'])->name('profile.destroy');
});

require __DIR__.'/auth.php';
