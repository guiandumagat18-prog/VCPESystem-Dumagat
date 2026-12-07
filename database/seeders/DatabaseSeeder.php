<?php

namespace Database\Seeders;

use App\Models\PetOwner;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        PetOwner::create(['name' => 'Juan Dela Cruz', 'phone' => '+639171234567']);
        PetOwner::create(['name' => 'Maria Santos',   'phone' => '+639187654321']);

        $this->call(VeterinarianSeeder::class);
    }
}