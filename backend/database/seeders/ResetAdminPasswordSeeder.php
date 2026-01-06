<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;

class ResetAdminPasswordSeeder extends Seeder
{
  public function run(): void
  {
    $user = User::where('email', 'admin@example.com')->first();
    if ($user) {
      $user->password = 'password';
      $user->save();
      $this->command->info('Password reset successfully to "password"');
    } else {
      $this->command->error('User not found.');
    }
  }
}
