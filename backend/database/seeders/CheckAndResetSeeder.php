<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use Illuminate\Support\Facades\Hash;

class CheckAndResetSeeder extends Seeder
{
  public function run(): void
  {
    $email = 'admin@gmail.com';
    $password = 'Hapiz123';

    $user = User::where('email', $email)->first();

    if (!$user) {
      $this->command->error("User $email NOT FOUND");
      $user = User::create([
        'name' => 'Admin',
        'email' => $email,
        'password' => Hash::make($password),
        'role' => 'admin'
      ]);
      $this->command->info("Created new user.");
    } else {
      $this->command->info("User found.");
    }

    // Check current
    if (Hash::check($password, $user->password)) {
      $this->command->info("CURRENT PASSWORD MATCHES 'Hapiz123'");
    } else {
      $this->command->warn("CURRENT PASSWORD DOES NOT MATCH. Reseting...");
      $user->password = Hash::make($password);
      $user->save();
    }

    // Verify again
    $user->refresh();
    if (Hash::check($password, $user->password)) {
      $this->command->info("VERIFICATION: SUCCESS! Password is now 'Hapiz123'");
    } else {
      $this->command->error("VERIFICATION: FAILED! Something is wrong with hashing.");
    }
  }
}
