<?php

use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Route;

Route::get('/', [App\Http\Controllers\IndexController::class, 'index']);

// 登录页走 Inertia，POST 仍复用 Auth\LoginController
Route::get('/login', [App\Http\Controllers\Auth\LoginController::class, 'showLoginForm'])->name('login');
Route::post('/login', [App\Http\Controllers\Auth\LoginController::class, 'login']);
Auth::routes(['login' => false]);

Route::controller(App\Http\Controllers\PostController::class)->prefix('post')->group(function () {
    Route::get('/list', 'list')->name('post.list');
    Route::get('/edit/{id?}', 'edit')->name('post.edit');
    Route::post('/post', 'post')->name('post.post');
    Route::post('/del/{post}', 'del')->name('post.del');
    Route::get('/show/{id}', 'show')->name('post.show');
});


Route::controller(App\Http\Controllers\LogController::class)->prefix('log')->group(function () {
    Route::get('/list', 'list')->name('log.list');
});


Route::get('/test', function (\App\Services\TestService $service) {
    return $service->test();
});

Route::get('/test2', function (\App\Services\TestService $service) {
    return $service->test2();
});