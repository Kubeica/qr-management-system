<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\User;
use App\Models\Item;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // Create default admin user
        User::create([
            'username' => 'admin',
            'name' => 'Admin User',
            'email' => 'admin@qrsystem.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin',
            'is_active' => true,
            'department' => 'Administration',
        ]);

        // Create a viewer user for testing
        User::create([
            'username' => 'viewer',
            'name' => 'Viewer User',
            'email' => 'viewer@qrsystem.com',
            'password' => Hash::make('viewer123'),
            'role' => 'viewer',
            'is_active' => true,
            'department' => 'Operations',
        ]);

        // Create some sample items
        Item::create([
            'name' => 'Excavator CAT 320',
            'number' => 'MCH001',
            'type' => 'machine',
            'status' => 'active',
            'location' => 'Site A',
            'hourly_rate' => 50000,
            'price_per_load' => 0,
        ]);

        Item::create([
            'name' => 'John Smith',
            'number' => 'EMP001',
            'type' => 'employee',
            'status' => 'active',
            'location' => 'Site A',
            'hourly_rate' => 15000,
            'price_per_load' => 0,
        ]);

        Item::create([
            'name' => 'Tipper Truck 001',
            'number' => 'TIP001',
            'type' => 'tipper',
            'status' => 'active',
            'location' => 'Depot',
            'hourly_rate' => 0,
            'price_per_load' => 75000,
        ]);

        $this->command->info('Database seeded successfully!');
        $this->command->info('Admin credentials: username=admin, password=admin123');
        $this->command->info('Viewer credentials: username=viewer, password=viewer123');
    }
}
