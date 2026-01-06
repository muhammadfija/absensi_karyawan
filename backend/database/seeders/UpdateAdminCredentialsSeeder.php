<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;

class UpdateAdminCredentialsSeeder extends Seeder
{
  public function run(): void
  {
    $user = User::where('email', 'admin@gmail.com')
      ->orWhere('email', 'admin@example.com')
      ->first();

    if ($user) {
      $user->email = 'admin@gmail.com';
      $user->password = Hash::make('Hapiz123'); // Explicitly hash!
      $user->save();
      $this->command->info('Admin updated: admin@gmail.com / Hapiz123 (Manual Hash)');
    } else {
      // Create new
      User::create([
        'name' => 'Admin',
        'email' => 'admin@gmail.com',
        'password' => Hash::make('Hapiz123'),
        'role' => 'admin',
      ]);
      $this->command->info('Admin created: admin@gmail.com / Hapiz123 (Manual Hash)');
    }
  }
}
