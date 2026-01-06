<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Attendance;
use Illuminate\Support\Facades\Auth;
use Carbon\Carbon;

class AttendanceController extends Controller
{
  /**
   * Admin: Get all attendance records
   */
  public function index(Request $request)
  {
    $query = Attendance::with('user')->orderBy('date', 'desc');

    if ($request->date) {
      $query->whereDate('date', $request->date);
    }

    return response()->json($query->get());
  }

  public function checkIn(Request $request)
  {
    $user = Auth::user();
    $date = Carbon::today();

    // Check if already checked in
    $existing = Attendance::where('user_id', $user->id)->where('date', $date)->first();
    if ($existing) {
      return response()->json(['message' => 'Already checked in today'], 400);
    }

    // Set late threshold (e.g., 08:30:00)
    $now = Carbon::now();
    $threshold = Carbon::today()->setHour(8)->setMinute(30)->setSecond(0);
    $status = $now->greaterThan($threshold) ? 'late' : 'present';

    $attendance = Attendance::create([
      'user_id' => $user->id,
      'date' => $date,
      'time_in' => $now,
      'status' => $status,
      'lat_in' => $request->lat,
      'long_in' => $request->long,
    ]);

    return response()->json(['message' => 'Check in successful', 'data' => $attendance]);
  }

  public function checkOut(Request $request)
  {
    $user = Auth::user();
    $date = Carbon::today();

    $attendance = Attendance::where('user_id', $user->id)->where('date', $date)->first();

    if (!$attendance) {
      return response()->json(['message' => 'You have not checked in yet'], 400);
    }

    if ($attendance->time_out) {
      return response()->json(['message' => 'Already checked out'], 400);
    }

    $attendance->update([
      'time_out' => Carbon::now(),
      'lat_out' => $request->lat,
      'long_out' => $request->long,
    ]);

    return response()->json(['message' => 'Check out successful', 'data' => $attendance]);
  }

  public function today(Request $request)
  {
    $attendance = Attendance::where('user_id', $request->user()->id)
      ->where('date', Carbon::today())
      ->first();

    return response()->json([
      'time_in' => $attendance ? $attendance->time_in : null,
      'time_out' => $attendance ? $attendance->time_out : null,
    ]);
  }

  public function history(Request $request)
  {
    $history = Attendance::where('user_id', $request->user()->id)
      ->orderBy('date', 'desc')
      ->limit(30)
      ->get();

    return response()->json($history);
  }
}
