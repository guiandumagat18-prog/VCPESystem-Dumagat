<?php

namespace Tests\Feature;

use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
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

    public function test_user_dashboard_renders_with_pets_and_visits(): void
    {
        $user  = User::factory()->create(['is_admin' => false]);
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);
        $pet   = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog', 'breed' => 'Shih Tzu']);

        $veterinarian = Veterinarian::create(['name' => 'Dr. Reyes']);
        $visit = MedicalVisit::create([
            'pet_id'           => $pet->id,
            'veterinarian_id'  => $veterinarian->id,
            'examination_date' => '2026-11-02',
            'diagnosis'        => 'Routine checkup',
            'procedure_cost'   => 500,
            'payment_status'   => 'paid',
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
                ->where('recentVisits.0.veterinarian', 'Dr. Reyes'));
    }

    public function test_user_dashboard_shows_empty_state_when_no_pets_exist(): void
    {
        $user = User::factory()->create(['is_admin' => false]);
        // Ensure a PetOwner record exists but has no pets
        PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('user/dashboard')
                ->has('pets', 0)
                ->has('recentVisits', 0));
    }

    public function test_user_dashboard_only_shows_own_pets(): void
    {
        $user  = User::factory()->create(['is_admin' => false]);
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);
        $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);

        // Another owner's pet — must NOT appear on this user's dashboard
        $otherOwner = PetOwner::create(['name' => 'Other Person', 'phone' => null]);
        $otherOwner->pets()->create(['name' => 'Stranger', 'species' => 'Cat']);

        $this->actingAs($user)
            ->get(route('dashboard'))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('user/dashboard')
                ->has('pets', 1)
                ->where('pets.0.name', 'Mochi'));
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
}
