<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Leave;
use Illuminate\Support\Facades\Auth;

class LeaveController extends Controller
{
  /**
   * Admin: Get all leave requests
   */
  public function index()
  {
    return response()->json(Leave::with('user')->orderBy('created_at', 'desc')->get());
  }

  /**
   * Employee: Get my leave requests
   */
  public function myLeaves()
  {
    return response()->json(Leave::where('user_id', Auth::id())->orderBy('created_at', 'desc')->get());
  }

  /**
   * Employee: Create leave request
   */
  public function store(Request $request)
  {
    $request->validate([
      'type' => 'required|in:sick,annual,permission,emergency',
      'start_date' => 'required|date',
      'end_date' => 'required|date|after_or_equal:start_date',
      'reason' => 'required|string',
    ]);

    $leave = Leave::create([
      'user_id' => Auth::id(),
      'type' => $request->type,
      'start_date' => $request->start_date,
      'end_date' => $request->end_date,
      'reason' => $request->reason,
      'status' => 'pending'
    ]);

    return response()->json([
      'message' => 'Pengajuan berhasil dikirim',
      'data' => $leave
    ], 201);
  }

  /**
   * Admin: Approve leave
   */
  public function approve($id)
  {
    $leave = Leave::findOrFail($id);
    $leave->update([
      'status' => 'approved',
      'approved_by' => Auth::id()
    ]);

    return response()->json(['message' => 'Pengajuan disetujui', 'data' => $leave]);
  }

  /**
   * Admin: Reject leave
   */
  public function reject($id)
  {
    $leave = Leave::findOrFail($id);
    $leave->update([
      'status' => 'rejected',
      'approved_by' => Auth::id()
    ]);

    return response()->json(['message' => 'Pengajuan ditolak', 'data' => $leave]);
  }
}
