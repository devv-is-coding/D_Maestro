<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\AudioFileController;
use App\Http\Controllers\MusicSheetController;
use App\Http\Controllers\TranspositionController;
use App\Http\Controllers\PracticeController;

// Public Auth routes
Route::controller(AuthController::class)->group(function () {
    Route::post('/register', 'register');
    Route::post('/login', 'login');
});

// Protected routes
Route::middleware('auth:sanctum')->group(function () {

    // Auth/Profile
    Route::controller(AuthController::class)->group(function () {
        Route::get('/profile', 'profile');
        Route::post('/logout', 'logout');
        Route::put('/profile', 'editProfile'); // renamed for clarity
    });

    // Audio Files
    Route::apiResource('audio-files', AudioFileController::class)
    ->only(['index', 'store']);

    // Music Sheets
    Route::apiResource('music-sheets', MusicSheetController::class)
        ->only(['index', 'show']);

    // Transpositions
    Route::apiResource('transpositions', TranspositionController::class)
        ->only(['store']);

    // Practices
    Route::apiResource('practices', PracticeController::class)
        ->only(['store']);
});
