<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\User;
use App\Models\Employee;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class EmployeeController extends Controller
{
  public function index()
  {
    $employees = Employee::with('user')->orderBy('created_at', 'desc')->get();
    return response()->json($employees);
  }

  public function store(Request $request)
  {
    $request->validate([
      'name' => 'required|string|max:255',
      'email' => 'required|string|email|max:255|unique:users',
      'password' => 'required|string|min:8',
      'role' => 'required|in:admin,employee,karyawan',
      'nik' => 'required|string|unique:employees',
      'position' => 'nullable|string',
      'department' => 'nullable|string',
    ]);

    return DB::transaction(function () use ($request) {
      $user = User::create([
        'name' => $request->name,
        'email' => $request->email,
        'password' => Hash::make($request->password),
        'role' => $request->role === 'admin' ? 'admin' : 'karyawan',
        'is_approved' => true,
      ]);

      $employee = Employee::create([
        'user_id' => $user->id,
        'nik' => $request->nik,
        'position' => $request->position,
        'department' => $request->department,
        'address' => $request->address,
        'phone' => $request->phone,
      ]);

      return response()->json($employee->load('user'), 201);
    });
  }

  public function show($id)
  {
    $employee = Employee::with('user')->findOrFail($id);
    return response()->json($employee);
  }

  public function update(Request $request, $id)
  {
    $employee = Employee::findOrFail($id);
    $user = $employee->user;

    $request->validate([
      'name' => 'required|string|max:255',
      'email' => ['nullable', 'string', 'email', 'max:255', Rule::unique('users')->ignore($user->id)],
      'nik' => ['required', 'string', Rule::unique('employees')->ignore($employee->id)],
      'position' => 'nullable|string',
      'department' => 'nullable|string',
      'password' => 'nullable|string|min:8',
    ]);

    return DB::transaction(function () use ($request, $employee, $user) {
      $userData = [
        'name' => $request->name,
      ];

      if ($request->filled('email')) {
        $userData['email'] = $request->email;
      }

      if ($request->filled('password')) {
        $userData['password'] = Hash::make($request->password);
      }

      $user->update($userData);

      $employee->update([
        'nik' => $request->nik,
        'position' => $request->position,
        'department' => $request->department,
        'address' => $request->address,
        'phone' => $request->phone,
      ]);

      return response()->json($employee->load('user'));
    });
  }

  public function destroy($id)
  {
    $employee = Employee::findOrFail($id);
    return DB::transaction(function () use ($employee) {
      $user = $employee->user;
      $employee->delete();
      if ($user) {
        $user->delete();
      }
      return response()->json(['message' => 'Employee and user account deleted successfully']);
    });
  }
}
