<?php

namespace Database\Seeders;

use App\Models\Veterinarian;
use Illuminate\Database\Seeder;

class VeterinarianSeeder extends Seeder
{
    public function run(): void
    {
        Veterinarian::firstOrCreate(
            ['vet_doctor_name' => 'Dr. Reyes'],
            ['specialization' => 'General'],
        );

        Veterinarian::firstOrCreate(
            ['vet_doctor_name' => 'Dr. Cruz'],
            ['specialization' => 'Surgery'],
        );
    }
}
