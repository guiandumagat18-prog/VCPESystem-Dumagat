<?php

namespace Tests\Feature;

use App\Models\MedicalVisit;
use App\Models\PetOwner;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Veterinarian;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardTest extends TestCase
{
    use RefreshDatabase;

    // -----------------------------------------------------------------------
    // User dashboard (is_admin = false)
    // -----------------------------------------------------------------------

    public function test_user_dashboard_renders_the_users_pets_and_recent_visits(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);
        $pet = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog', 'breed' => 'Shih Tzu']);

        $veterinarian = Veterinarian::create(['vet_doctor_name' => 'Dr. Reyes']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $veterinarian->id,
            'examination_date' => '2026-11-02',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 500,
            'payment_status' => 'paid',
        ]);
        Treatment::create([
            'visit_id' => $visit->id,
            'treatment_given' => 'Vaccination',
            'description' => 'Annual booster',
            'cost' => 125,
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('user/dashboard')
                ->where('userName', $user->name)
                ->has('pets', 1)
                ->where('pets.0.name', 'Mochi')
                ->has('recentVisits', 1)
                ->where('recentVisits.0.pet_name', 'Mochi')
                ->where('recentVisits.0.procedure_cost', '500.00')
                ->where('recentVisits.0.total_cost', '625.00')
                ->where('recentVisits.0.veterinarian', 'Dr. Reyes')
                ->where('recentVisits.0.treatments.0.name', 'Vaccination')
                ->where('recentVisits.0.treatments.0.description', 'Annual booster'));
    }

    public function test_user_dashboard_shows_empty_state_when_no_pets_exist(): void
    {
        $user = User::factory()->create(['is_admin' => false]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('user/dashboard')
                ->has('pets', 0)
                ->has('recentVisits', 0));
    }

    public function test_user_dashboard_does_not_show_pets_or_visits_from_unlinked_owners(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        $owner = PetOwner::create(['name' => 'Unlinked Owner', 'phone' => null]);
        $pet = $owner->pets()->create(['name' => 'Stranger', 'species' => 'Cat']);
        $veterinarian = Veterinarian::create(['vet_doctor_name' => 'Dr. Reyes']);

        $olderVisit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $veterinarian->id,
            'examination_date' => '2026-11-02',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 500,
            'payment_status' => 'paid',
        ]);
        $sameDateVisit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $veterinarian->id,
            'examination_date' => '2026-11-02',
            'diagnosis' => 'Follow-up',
            'procedure_cost' => 250,
            'payment_status' => 'pending',
        ]);
        $newestVisit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $veterinarian->id,
            'examination_date' => '2026-11-03',
            'diagnosis' => 'Vaccination',
            'procedure_cost' => 100,
            'payment_status' => 'paid',
        ]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('user/dashboard')
                ->has('pets', 0)
                ->has('recentVisits', 0));
    }

    // -----------------------------------------------------------------------
    // Admin dashboard redirect
    // -----------------------------------------------------------------------

    public function test_admin_is_redirected_to_admin_dashboard(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);

        $this->actingAs($admin)
            ->get(route('dashboard'))
            ->assertRedirect(route('admin.dashboard'));
    }

    public function test_admin_dashboard_shows_recent_visit_owner_pet_diagnosis_and_cost(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $owner = PetOwner::create(['name' => 'Jamie Rivera', 'phone' => '09171234567']);
        $pet = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);
        $veterinarian = Veterinarian::create(['vet_doctor_name' => 'Myco Ramos']);

        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $veterinarian->id,
            'examination_date' => '2026-11-02',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 750,
            'payment_status' => 'pending',
        ]);
        Treatment::create([
            'visit_id' => $visit->id,
            'treatment_given' => 'Vaccine',
            'cost' => 100,
        ]);

        $this->actingAs($admin)
            ->get(route('admin.dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/dashboard')
                ->where('stats.total_revenue', 0)
                ->has('recentVisits', 1)
                ->where('recentVisits.0.pet.name', 'Mochi')
                ->where('recentVisits.0.owner.name', 'Jamie Rivera')
                ->where('recentVisits.0.diagnosis', 'Routine checkup')
                ->where('recentVisits.0.procedure_cost', '750.00')
                ->where('recentVisits.0.total_cost', '850.00')
                ->where('recentVisits.0.treatments.0.cost', '100.00'));
    }
}
