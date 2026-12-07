<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    private array $vets = [
        ['Arjay Salanap', 'General Practice'],
        ['Myco Ramos', 'Surgery'],
        ['Tharver Fuentes', 'Internal Medicine'],
    ];

    public function up(): void
    {
        // Production data only; tests assert exact veterinarian counts.
        if (app()->environment('testing')) {
            return;
        }

        foreach ($this->vets as [$name, $specialization]) {
            if (! DB::table('veterinarians')->where('vet_doctor_name', $name)->exists()) {
                DB::table('veterinarians')->insert([
                    'vet_doctor_name' => $name,
                    'specialization' => $specialization,
                    'created_at' => now(),
                    'updated_at' => now(),
                ]);
            }
        }
    }

    public function down(): void
    {
        DB::table('veterinarians')->whereIn('vet_doctor_name', array_column($this->vets, 0))->delete();
    }
};
