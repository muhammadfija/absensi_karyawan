<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Storage;
use Illuminate\Validation\Rule;

class ProfileController extends Controller
{
  public function show(Request $request)
  {
    $user = $request->user();
    if ($user->role === 'karyawan') {
      $user->load('employee');
    }
    return response()->json($user);
  }

  public function update(Request $request)
  {
    $user = $request->user();

    $request->validate([
      'name' => 'required|string|max:255',
      'email' => [
        'required',
        'string',
        'email',
        'max:255',
        Rule::unique('users')->ignore($user->id),
      ],
      'password' => 'nullable|string|min:8|confirmed',
      'avatar' => 'nullable|image|mimes:jpeg,png,jpg,gif|max:2048', // Max 2MB
    ]);

    $user->name = $request->name;
    $user->email = $request->email;

    if ($request->filled('password')) {
      $user->password = Hash::make($request->password);
    }

    // Handle Avatar Upload
    if ($request->hasFile('avatar')) {
      // Delete old avatar if exists
      if ($user->avatar && Storage::disk('public')->exists($user->avatar)) {
        Storage::disk('public')->delete($user->avatar);
      }

      $path = $request->file('avatar')->store('avatars', 'public');
      $user->avatar = $path;
    }

    $user->save();

    if ($user->role === 'karyawan') {
      $request->validate([
        'nik' => 'nullable|string|max:20',
        'position' => 'nullable|string|max:100',
        'department' => 'nullable|string|max:100',
        'address' => 'nullable|string',
        'phone' => 'nullable|string|max:20',
      ]);

      $user->employee()->updateOrCreate(
        ['user_id' => $user->id],
        $request->only(['nik', 'position', 'department', 'address', 'phone'])
      );
    }

    return response()->json([
      'message' => 'Profil berhasil diperbarui',
      'user' => $user->load('employee')
    ]);
  }
}
