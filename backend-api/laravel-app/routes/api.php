<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\ItemController;
use App\Http\Controllers\ScanController;
use App\Http\Controllers\WorkHourController;
use App\Http\Controllers\TipperLoadController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
|
| Here is where you can register API routes for your application.
| Copy this file contents to routes/api.php in your Laravel installation
|
*/

// Public routes
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Protected routes (require authentication)
Route::middleware('auth:api')->group(function () {
    // Auth routes
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'me']);
    Route::post('/refresh', [AuthController::class, 'refresh']);

    // User management routes
    Route::get('/users', [UserController::class, 'index']);
    Route::post('/users', [UserController::class, 'store']);
    Route::get('/users/{id}', [UserController::class, 'show']);
    Route::put('/users/{id}', [UserController::class, 'update']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    // Items routes
    Route::get('/items', [ItemController::class, 'index']);
    Route::post('/items', [ItemController::class, 'store']);
    Route::get('/items/statistics', [ItemController::class, 'statistics']);
    Route::get('/items/type/{type}', [ItemController::class, 'getByType']);
    Route::get('/items/number/{number}', [ItemController::class, 'getByNumber']);
    Route::get('/items/{id}', [ItemController::class, 'show']);
    Route::put('/items/{id}', [ItemController::class, 'update']);
    Route::delete('/items/{id}', [ItemController::class, 'destroy']);

    // Scans routes
    Route::get('/scans', [ScanController::class, 'index']);
    Route::post('/scans', [ScanController::class, 'store']);
    Route::get('/scans/today', [ScanController::class, 'today']);
    Route::get('/scans/item/{number}', [ScanController::class, 'byItemNumber']);
    Route::delete('/scans/{id}', [ScanController::class, 'destroy']);

    // Work Hours routes
    Route::get('/work-hours', [WorkHourController::class, 'index']);
    Route::post('/work-hours', [WorkHourController::class, 'store']);
    Route::put('/work-hours/{id}', [WorkHourController::class, 'update']);
    Route::get('/work-hours/today', [WorkHourController::class, 'today']);
    Route::get('/work-hours/item/{number}', [WorkHourController::class, 'byNumber']);
    Route::get('/work-hours/statistics', [WorkHourController::class, 'statistics']);
    Route::delete('/work-hours/{id}', [WorkHourController::class, 'destroy']);

    // Tipper Loads routes
    Route::get('/tipper-loads', [TipperLoadController::class, 'index']);
    Route::post('/tipper-loads', [TipperLoadController::class, 'store']);
    Route::put('/tipper-loads/{id}', [TipperLoadController::class, 'update']);
    Route::get('/tipper-loads/today', [TipperLoadController::class, 'today']);
    Route::get('/tipper-loads/tipper/{number}', [TipperLoadController::class, 'byTipperNumber']);
    Route::get('/tipper-loads/summary', [TipperLoadController::class, 'summary']);
    Route::get('/tipper-loads/statistics', [TipperLoadController::class, 'statistics']);
    Route::delete('/tipper-loads/{id}', [TipperLoadController::class, 'destroy']);
});
