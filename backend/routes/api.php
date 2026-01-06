<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use App\Http\Controllers\EmployeeController;
use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\LeaveController;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/register', [AuthController::class, 'register']);

Route::middleware('auth:sanctum')->group(function () {
  Route::post('/logout', [AuthController::class, 'logout']);
  Route::get('/user', [AuthController::class, 'me']);

  // Profile
  Route::get('/profile', [\App\Http\Controllers\ProfileController::class, 'show']);
  Route::put('/profile', [\App\Http\Controllers\ProfileController::class, 'update']);

  // User Management (Admin only)
  Route::middleware('role:admin')->group(function () {
    // Dashboard
    Route::get('/dashboard/stats', [\App\Http\Controllers\DashboardController::class, 'stats']);

    Route::get('/users', [UserController::class, 'index']);
    Route::put('/users/{id}/approve', [UserController::class, 'approve']);
    Route::put('/users/{id}/reject', [UserController::class, 'reject']);
    Route::delete('/users/{id}', [UserController::class, 'destroy']);

    Route::get('/attendance/list', [AttendanceController::class, 'index']);
    Route::get('/leaves', [LeaveController::class, 'index']);
    Route::put('/leaves/{id}/approve', [LeaveController::class, 'approve']);
    Route::put('/leaves/{id}/reject', [LeaveController::class, 'reject']);

    Route::apiResource('employees', EmployeeController::class);
  });

  // Attendance
  Route::post('/attendance/check-in', [AttendanceController::class, 'checkIn']);
  Route::post('/attendance/check-out', [AttendanceController::class, 'checkOut']);
  Route::get('/attendance/today', [AttendanceController::class, 'today']);
  Route::get('/attendance/history', [AttendanceController::class, 'history']);

  // Leaves
  Route::get('/leaves/my', [LeaveController::class, 'myLeaves']);
  Route::post('/leaves', [LeaveController::class, 'store']);
});
