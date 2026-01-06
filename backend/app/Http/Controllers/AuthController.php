<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\User;

class AuthController extends Controller
{
  public function login(Request $request)
  {
    $request->validate([
      'email' => 'required|email',
      'password' => 'required',
    ]);

    if (Auth::attempt($request->only('email', 'password'))) {
      /** @var \App\Models\User $user */
      $user = Auth::user();

      if (!$user->is_approved) {
        Auth::logout();
        return response()->json(['message' => 'Akun Anda belum disetujui oleh Admin.'], 403);
      }

      $token = $user->createToken('auth_token')->plainTextToken;

      return response()->json([
        'message' => 'Login success',
        'token' => $token,
        'user' => $user
      ]);
    }

    return response()->json(['message' => 'Email atau password salah'], 401);
  }

  public function logout(Request $request)
  {
    $request->user()->currentAccessToken()->delete();
    return response()->json(['message' => 'Logged out']);
  }

  public function me(Request $request)
  {
    return response()->json($request->user());
  }
  public function register(Request $request)
  {
    $request->validate([
      'name' => 'required|string|max:255',
      'email' => 'required|string|email|max:255|unique:users',
      'password' => 'required|string|min:8',
    ]);

    $user = User::create([
      'name' => $request->name,
      'email' => $request->email,
      'password' => Hash::make($request->password),
      'role' => 'karyawan',
      'is_approved' => false,
    ]);

    return response()->json([
      'message' => 'Registrasi berhasil! Silakan hubungi Admin untuk persetujuan akun.',
      'user' => $user
    ], 201);
  }
}
