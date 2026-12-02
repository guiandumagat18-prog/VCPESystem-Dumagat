<?php

namespace Tests\Feature;

use App\Models\PetOwner;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class PetManagementTest extends TestCase
{
    use RefreshDatabase;

    public function test_pet_pages_render(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/pets')
            ->assertInertia(fn (Assert $page) => $page
                ->component('pets/index')
                ->has('pets.data', 0));

        $this->get('/pets/create')
            ->assertInertia(fn (Assert $page) => $page
                ->component('pets/create'));
    }

    public function test_pet_directory_search_is_scoped_to_the_authenticated_owner(): void
    {
        $user = User::factory()->create();
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);
        $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);
        $otherOwner = PetOwner::create(['name' => 'Other Owner', 'phone' => null]);
        $otherOwner->pets()->create(['name' => 'Mochi Stranger', 'species' => 'Cat']);

        $this->actingAs($user)
            ->get(route('pets.index', ['search' => 'Mochi']))
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->has('pets.data', 1)
                ->where('pets.data.0.name', 'Mochi'));
    }

    public function test_edit_pet_page_renders_with_pet_and_owner_options(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user);
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => 'Jamie Rivera', 'phone' => '+639171234567']);
        $pet = $owner->pets()->create([
            'name' => 'Mochi',
            'species' => 'Dog',
            'breed' => 'Shih Tzu',
        ]);

        $this->get(route('pets.edit', $pet))
            ->assertInertia(fn (Assert $page) => $page
                ->component('pets/edit')
                ->where('pet.id', $pet->id)
                ->where('pet.owner_id', $owner->id)
                ->has('owners', 1)
                ->where('owners.0.name', $owner->name));
    }

    public function test_pet_form_creates_a_pet_and_redirects_to_the_directory(): void
    {
        $this->actingAs(User::factory()->create());
        $owner = PetOwner::create(['name' => 'Jamie Rivera', 'phone' => '+639171234567']);

        $this->post('/pets', [
            'owner_name' => $owner->name,
            'name' => 'Mochi',
            'species' => 'Dog',
            'breed' => 'Shih Tzu',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pets', [
            'owner_id' => $owner->id,
            'name' => 'Mochi',
            'species' => 'Dog',
            'breed' => 'Shih Tzu',
        ]);
    }

    public function test_pet_form_creates_a_new_owner_from_the_entered_name(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post('/pets', [
            'owner_name' => 'Taylor Reed',
            'name' => 'Poppy',
            'species' => 'Cat',
            'breed' => 'Tabby',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pet_owners', [
            'user_id' => $user->id,
            'name' => 'Taylor Reed',
            'phone' => null,
        ]);
        $this->assertDatabaseHas('pets', [
            'name' => 'Poppy',
            'species' => 'Cat',
        ]);
        $this->assertDatabaseHas('pets', [
            'owner_id' => PetOwner::where('name', 'Taylor Reed')->value('id'),
            'name' => 'Poppy',
        ]);
    }

    public function test_pet_form_links_an_existing_unlinked_owner_to_the_authenticated_user(): void
    {
        $user = User::factory()->create();
        $owner = PetOwner::create(['name' => $user->name, 'phone' => null]);

        $this->actingAs($user)->post('/pets', [
            'owner_name' => $user->name,
            'name' => 'Milo',
            'species' => 'Dog',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pet_owners', [
            'id' => $owner->id,
            'user_id' => $user->id,
        ]);
        $this->assertDatabaseHas('pets', [
            'owner_id' => $owner->id,
            'name' => 'Milo',
        ]);
    }

    public function test_pet_form_uses_the_authenticated_users_owner_record(): void
    {
        $user = User::factory()->create();

        $this->actingAs($user)->post('/pets', [
            'name' => 'Poppy',
            'species' => 'Cat',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pets', [
            'owner_id' => PetOwner::where('user_id', $user->id)->value('id'),
            'name' => 'Poppy',
            'species' => 'Cat',
        ]);
    }

    public function test_admin_can_register_a_pet_for_a_selected_owner(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $owner = PetOwner::create(['name' => 'Jamie Rivera', 'phone' => null]);

        $this->actingAs($admin)->post(route('pets.store'), [
            'owner_id' => $owner->id,
            'name' => 'Mochi',
            'species' => 'Dog',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pets', [
            'owner_id' => $owner->id,
            'name' => 'Mochi',
            'species' => 'Dog',
        ]);
    }

    public function test_pet_update_saves_changes_and_redirects_to_the_directory(): void
    {
        $this->actingAs(User::factory()->create(['is_admin' => true]));
        $owner = PetOwner::create(['name' => 'Jamie Rivera', 'phone' => '+639171234567']);
        $newOwner = PetOwner::create(['name' => 'Taylor Reed', 'phone' => null]);
        $pet = $owner->pets()->create([
            'name' => 'Mochi',
            'species' => 'Dog',
            'breed' => 'Shih Tzu',
        ]);

        $this->put(route('pets.update', $pet), [
            'owner_id' => $newOwner->id,
            'name' => 'Poppy',
            'species' => 'Cat',
            'breed' => 'Tabby',
        ])->assertRedirect(route('pets.index'));

        $this->assertDatabaseHas('pets', [
            'id' => $pet->id,
            'owner_id' => $newOwner->id,
            'name' => 'Poppy',
            'species' => 'Cat',
            'breed' => 'Tabby',
        ]);
    }

    public function test_only_admins_can_delete_pets(): void
    {
        $user = User::factory()->create();
        $owner = PetOwner::create(['user_id' => $user->id, 'name' => $user->name, 'phone' => null]);
        $pet = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);

        $this->actingAs($user)
            ->delete(route('pets.destroy', $pet))
            ->assertForbidden();

        $admin = User::factory()->create(['is_admin' => true]);
        $this->actingAs($admin)
            ->delete(route('pets.destroy', $pet))
            ->assertRedirect(route('pets.index'));

        $this->assertDatabaseMissing('pets', ['id' => $pet->id]);
    }

    public function test_users_cannot_access_another_owners_pet(): void
    {
        $user = User::factory()->create();
        $owner = PetOwner::create(['name' => 'Other Owner', 'phone' => null]);
        $pet = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);

        $this->actingAs($user)
            ->get(route('pets.edit', $pet))
            ->assertNotFound();
    }
}
