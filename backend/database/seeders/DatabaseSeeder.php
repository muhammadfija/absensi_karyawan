<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Database\Console\Seeds\WithoutModelEvents; // Added this import to match previous file structure if needed, though not strictly necessary if trait is removed or used.
// The previous file used WithoutModelEvents, I will keep it if it was there, or just ignore. 
// Actually, standard Laravel 11 seeder structure.

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Admin
        User::create([
            'name' => 'Admin',
            'email' => 'admin@example.com',
            'password' => Hash::make('password'),
            'role' => 'admin',
        ]);

        // Optional: Dummy Employee for testing
        // User::create([
        //     'name' => 'Karyawan 1', 
        //     'email' => 'karyawan@example.com', 
        //     'password' => Hash::make('password'), 
        //     'role' => 'employee'
        // ]);
    }
}
