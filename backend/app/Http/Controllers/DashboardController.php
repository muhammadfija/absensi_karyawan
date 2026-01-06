<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Employee;
use App\Models\Attendance;
use App\Models\Leave;
use Carbon\Carbon;

class DashboardController extends Controller
{
  public function stats()
  {
    $totalEmployees = Employee::count();
    $pendingApprovals = User::where('is_approved', false)->count();
    $todayPresent = Attendance::whereDate('date', Carbon::today())
      ->whereIn('status', ['present', 'late'])
      ->count();
    $pendingLeaves = Leave::where('status', 'pending')->count();

    $recentAttendance = Attendance::with('user')
      ->whereDate('date', Carbon::today())
      ->orderBy('time_in', 'desc')
      ->limit(5)
      ->get();

    return response()->json([
      'stats' => [
        'totalEmployees' => $totalEmployees,
        'pendingApprovals' => $pendingApprovals,
        'todayPresent' => $todayPresent,
        'pendingLeaves' => $pendingLeaves,
      ],
      'recentAttendance' => $recentAttendance
    ]);
  }
}
