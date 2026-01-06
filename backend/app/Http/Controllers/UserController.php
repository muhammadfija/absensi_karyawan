<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;

class UserController extends Controller
{
  /**
   * Get all users (for admin approval)
   */
  public function index()
  {
    $users = User::where('role', 'karyawan')
      ->orderBy('is_approved', 'asc')
      ->orderBy('created_at', 'desc')
      ->get();

    return response()->json($users);
  }

  /**
   * Approve user
   */
  public function approve($id)
  {
    $user = User::findOrFail($id);
    $user->is_approved = true;
    $user->save();

    return response()->json([
      'message' => 'User berhasil disetujui',
      'user' => $user
    ]);
  }

  /**
   * Reject/Suspend user
   */
  public function reject($id)
  {
    $user = User::findOrFail($id);
    $user->is_approved = false;
    $user->save();

    return response()->json([
      'message' => 'User ditolak/disuspend',
      'user' => $user
    ]);
  }

  /**
   * Delete user
   */
  public function destroy($id)
  {
    $user = User::findOrFail($id);

    // Don't allow deleting admin
    if ($user->role === 'admin') {
      return response()->json([
        'message' => 'Tidak dapat menghapus admin'
      ], 403);
    }

    $user->delete();

    return response()->json([
      'message' => 'User berhasil dihapus'
    ]);
  }
}
