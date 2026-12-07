<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Veterinarian;
use Database\Seeders\VeterinarianSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class VeterinarianManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_veterinarian_directory_displays_existing_records(): void
    {
        $veterinarian = Veterinarian::create([
            'vet_doctor_name' => 'Dr. Rivera',
            'specialization' => 'Surgery',
        ]);

        $this->actingAs(User::factory()->create())
            ->get(route('veterinarians.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('veterinarians/index')
                ->has('veterinarians', 1)
                ->where('veterinarians.0.id', $veterinarian->id)
                ->where('veterinarians.0.name', 'Dr. Rivera')
                ->where('veterinarians.0.specialization', 'Surgery'));
    }

    public function test_veterinarian_directory_handles_an_empty_table(): void
    {
        $this->actingAs(User::factory()->create())
            ->get(route('veterinarians.index'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('veterinarians/index')
                ->has('veterinarians', 0));
    }

    public function test_veterinarian_seeder_is_idempotent_and_does_not_overwrite_existing_records(): void
    {
        Veterinarian::create([
            'vet_doctor_name' => 'Dr. Reyes',
            'specialization' => 'Cardiology',
        ]);

        $seeder = new VeterinarianSeeder;
        $seeder->run();
        $seeder->run();

        $this->assertDatabaseCount('veterinarians', 2);
        $this->assertDatabaseHas('veterinarians', [
            'vet_doctor_name' => 'Dr. Reyes',
            'specialization' => 'Cardiology',
        ]);
    }
}
