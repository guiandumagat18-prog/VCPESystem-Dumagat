<?php

namespace Tests\Feature; // <-- MUST match the folder name

use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Models\Treatment;
use App\Models\User;
use App\Models\Veterinarian;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;
use Tests\TestCase;

class MedicalVisitBusinessRulesTest extends TestCase // <-- MUST match the file name
{
    use RefreshDatabase;

    private User $user;

    protected function setUp(): void
    {
        parent::setUp();

        $this->user = User::factory()->create(['is_admin' => true]);
        $this->actingAs($this->user);
    }

    private function setupPet(): Pet
    {
        $owner = PetOwner::create([
            'user_id' => $this->user->id,
            'name' => 'Test',
            'phone' => '+639170000000',
        ]);

        return Pet::create([
            'owner_id' => $owner->id, 'name' => 'Buddy',
            'species' => 'Dog', 'breed' => 'Aspin',
        ]);
    }

    public function test_visit_rejects_a_future_examination_date(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['vet_doctor_name' => 'Dr. A']);

        $response = $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2099-12-31',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 100,
        ]);

        $response->assertSessionHasErrors([
            'examination_date' => 'The examination date cannot be in the future.',
        ]);
        $this->assertDatabaseCount('medical_visits', 0);
    }

    public function test_visit_requires_diagnosis(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $response = $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => '',
            'procedure_cost' => 100,
            'payment_status' => 'pending',
        ]);

        $response->assertSessionHasErrors('diagnosis');
    }

    public function test_visit_pages_render_as_inertia_pages(): void
    {
        $veterinarian = Veterinarian::create(['vet_doctor_name' => 'Myco Ramos']);

        $this->get(route('admin.visits.create'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('admin/create-visit')
                ->has('owners')
                ->has('veterinarians', 1)
                ->where('veterinarians.0.name', $veterinarian->vet_doctor_name));

        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('visits/index')
                ->has('visits.data', 0));
    }

    public function test_admin_record_visit_page_displays_veterinarian_names(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $veterinarian = Veterinarian::create(['vet_doctor_name' => 'Myco Ramos']);

        $this->actingAs($admin)
            ->get(route('admin.visits.create'))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('admin/create-visit')
                ->has('veterinarians', 1)
                ->where('veterinarians.0.name', $veterinarian->vet_doctor_name));
    }

    public function test_procedure_cost_stores_the_manual_fee_and_total_adds_treatments(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Mild fever, needs rest.',
            'procedure_cost' => 999,
            'payment_status' => 'paid',
            'treatments' => [
                ['treatment_given' => 'Antibiotic', 'description' => 'Treat the infection', 'cost' => 150],
                ['treatment_given' => 'Vitamin', 'description' => 'Daily supplement', 'cost' => 50],
            ],
        ]);

        $this->assertDatabaseHas('medical_visits', [
            'procedure_cost' => '999.00',
            'payment_status' => 'pending',
        ]);
        $this->assertDatabaseHas('treatments', [
            'treatment_given' => 'Antibiotic',
            'description' => 'Treat the infection',
            'cost' => 150,
        ]);

        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.procedure_cost', '999.00')
                ->where('visits.data.0.total_cost', '1199.00'));
    }

    public function test_total_cost_adds_fee_and_one_two_or_three_treatment_costs(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $cases = [
            [
                'treatments' => [['cost' => '500.00']],
                'total' => '600.00',
            ],
            [
                'treatments' => [['cost' => '500.00'], ['cost' => '250.00']],
                'total' => '850.00',
            ],
            [
                'treatments' => [['cost' => '500.00'], ['cost' => '250.00'], ['cost' => '300.00']],
                'total' => '1150.00',
            ],
        ];

        foreach ($cases as $case) {
            $this->post(route('admin.visits.store'), [
                'pet_id' => $pet->id,
                'veterinarian_id' => $vet->id,
                'examination_date' => '2026-01-01',
                'diagnosis' => 'Routine checkup',
                'procedure_cost' => '100.00',
                'treatments' => array_map(
                    fn (array $treatment, int $index) => [
                        'treatment_given' => 'Treatment '.$index,
                        'cost' => $treatment['cost'],
                    ],
                    $case['treatments'],
                    array_keys($case['treatments']),
                ),
            ])->assertRedirect(route('admin.dashboard'));

            $this->get(route('visits.index'))
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->where('visits.data.0.procedure_cost', '100.00')
                    ->where('visits.data.0.total_cost', $case['total']));
        }
    }

    public function test_empty_treatment_cost_is_saved_and_calculated_as_zero(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => '25.00',
            'treatments' => [
                ['treatment_given' => 'Free assessment', 'cost' => ''],
            ],
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertDatabaseHas('treatments', [
            'treatment_given' => 'Free assessment',
            'cost' => '0.00',
        ]);
        $this->assertDatabaseHas('medical_visits', ['procedure_cost' => '25.00']);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.total_cost', '25.00'));
    }

    public function test_removing_a_treatment_recalculates_total_without_overwriting_procedure_fee(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 750,
            'payment_status' => 'pending',
        ]);
        $visit->treatments()->createMany([
            ['treatment_given' => 'Examination', 'cost' => '500.00'],
            ['treatment_given' => 'Medication', 'cost' => '250.00'],
        ]);

        $this->put(route('admin.visits.update', $visit), [
            'treatments_submitted' => 1,
            'treatments' => [
                ['treatment_given' => 'Examination', 'cost' => '500.00'],
            ],
        ])->assertRedirect(route('visits.index'));

        $this->assertDatabaseHas('medical_visits', [
            'id' => $visit->id,
            'procedure_cost' => '750.00',
        ]);
        $this->assertDatabaseCount('treatments', 1);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.total_cost', '1250.00'));
    }

    public function test_treatment_cost_validation_respects_decimal_column_limits(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $payload = [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => '0.00',
            'treatments' => [
                ['treatment_given' => 'Treatment', 'cost' => '99999999.99'],
            ],
        ];

        $this->post(route('admin.visits.store'), $payload)->assertRedirect(route('admin.dashboard'));
        $this->assertDatabaseHas('medical_visits', ['procedure_cost' => '0.00']);

        $payload['treatments'][0]['cost'] = '100000000.00';
        $this->post(route('admin.visits.store'), $payload)->assertSessionHasErrors('treatments.0.cost');

        $payload['treatments'][0]['cost'] = '-0.01';
        $this->post(route('admin.visits.store'), $payload)->assertSessionHasErrors('treatments.0.cost');
    }

    public function test_calculated_total_can_exceed_fee_column_limit_without_changing_the_fee(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => '10.00',
            'treatments' => [
                ['treatment_given' => 'Treatment A', 'cost' => '99999999.99'],
                ['treatment_given' => 'Treatment B', 'cost' => '0.01'],
            ],
        ])->assertRedirect(route('admin.dashboard'));
        $this->assertDatabaseHas('medical_visits', ['procedure_cost' => '10.00']);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.total_cost', '100000010.00'));
    }

    public function test_procedure_cost_is_preserved_and_is_the_total_when_no_treatments_exist(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $this->post(route('admin.visits.store'), [
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => '999999.99',
            'payment_status' => 'pending',
        ])->assertRedirect(route('admin.dashboard'));

        $this->assertDatabaseHas('medical_visits', ['procedure_cost' => '999999.99']);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.total_cost', '999999.99'));
    }

    public function test_admin_visit_saves_fee_and_calculates_total_separately(): void
    {
        $admin = User::factory()->create(['is_admin' => true]);
        $owner = PetOwner::create(['name' => 'Jamie Rivera', 'phone' => null]);
        $pet = $owner->pets()->create(['name' => 'Mochi', 'species' => 'Dog']);
        $vet = Veterinarian::create(['name' => 'Dr. A']);

        $this->actingAs($admin)
            ->post(route('admin.visits.store'), [
                'owner_id' => $owner->id,
                'pet_id' => $pet->id,
                'veterinarian_id' => $vet->id,
                'examination_date' => '2026-01-01',
                'diagnosis' => 'Routine checkup',
                'procedure_cost' => '12.34',
                'treatments' => [
                    ['treatment_given' => 'Vaccine', 'description' => 'Booster', 'cost' => '12.34'],
                ],
                'payment_status' => 'pending',
            ])
            ->assertRedirect(route('admin.dashboard'));

        $this->assertDatabaseHas('medical_visits', ['procedure_cost' => '12.34']);
        $this->assertDatabaseHas('treatments', [
            'treatment_given' => 'Vaccine',
            'description' => 'Booster',
            'cost' => '12.34',
        ]);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.procedure_cost', '12.34')
                ->where('visits.data.0.total_cost', '24.68'));
    }

    public function test_only_admin_can_mark_a_pending_visit_paid_and_payment_is_dated(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 100,
            'payment_status' => 'pending',
        ]);

        $this->actingAs(User::factory()->create())
            ->patch(route('admin.visits.payment-status', $visit), [
                'payment_status' => 'paid',
            ])->assertForbidden();

        $admin = User::factory()->create(['is_admin' => true]);
        $this->actingAs($admin)
            ->patch(route('admin.visits.payment-status', $visit), [
                'payment_status' => 'paid',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('medical_visits', [
            'id' => $visit->id,
            'payment_status' => 'paid',
        ]);
        $this->assertNotNull($visit->fresh()->paid_at);

        $this->patch(route('admin.visits.payment-status', $visit), [
            'payment_status' => 'cancelled',
        ])->assertSessionHasErrors('payment_status');

        $cancelledVisit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-02',
            'diagnosis' => 'Follow-up check',
            'procedure_cost' => 25,
            'payment_status' => 'pending',
        ]);

        $this->patch(route('admin.visits.payment-status', $cancelledVisit), [
            'payment_status' => 'cancelled',
        ])->assertSessionHasErrors('payment_status');

        $this->assertDatabaseHas('medical_visits', [
            'id' => $cancelledVisit->id,
            'payment_status' => 'pending',
            'paid_at' => null,
        ]);
    }

    public function test_admin_can_search_visits_across_fields_and_combine_the_filters(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['vet_doctor_name' => 'Dr. A']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-03-15',
            'diagnosis' => 'Seasonal allergy',
            'procedure_cost' => 100,
            'payment_status' => 'pending',
        ]);
        $visit->treatments()->create([
            'treatment_given' => 'Antihistamine',
            'cost' => '25.00',
        ]);
        $visit->treatments()->create([
            'treatment_given' => 'Antihistamine follow-up',
            'cost' => '10.00',
        ]);
        $otherOwner = PetOwner::create([
            'name' => 'Different Owner',
            'phone' => null,
        ]);
        $otherPet = Pet::create([
            'owner_id' => $otherOwner->id,
            'name' => 'Other',
            'species' => 'Cat',
        ]);
        $otherVisit = MedicalVisit::create([
            'pet_id' => $otherPet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-03-16',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 100,
            'payment_status' => 'paid',
        ]);

        foreach (['Buddy', 'Test', 'allergy', 'Antihistamine'] as $keyword) {
            $this->get(route('visits.index', ['search' => $keyword]))
                ->assertOk()
                ->assertInertia(fn (AssertableInertia $page) => $page
                    ->has('visits.data', 1)
                    ->where('visits.data.0.id', $visit->id)
                    ->where('filters.search', $keyword));
        }

        $this->get(route('visits.index', [
            'search' => 'Antihistamine',
            'date_from' => '2026-03-01',
            'date_to' => '2026-03-31',
            'payment_status' => 'pending',
        ]))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 1)
                ->where('visits.data.0.id', $visit->id)
                ->where('visits.data.0.total_cost', '135.00'));

        $this->get(route('visits.index', [
            'date_from' => '2026-03-16',
            'date_to' => '2026-03-16',
            'payment_status' => 'paid',
        ]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 1)
                ->where('visits.data.0.id', $otherVisit->id));

        $this->get(route('visits.index', ['date_to' => '2026-03-15']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 1)
                ->where('visits.data.0.id', $visit->id));

        $this->get(route('visits.index', ['search' => 'No matching record']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 0)
                ->where('filters.search', 'No matching record'));

        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('filters.search', '')
                ->where('filters.date_from', '')
                ->where('filters.date_to', '')
                ->where('filters.payment_status', ''));
    }

    public function test_filtered_visit_pagination_keeps_the_search_query(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['vet_doctor_name' => 'Dr. A']);

        foreach (range(1, 16) as $index) {
            MedicalVisit::create([
                'pet_id' => $pet->id,
                'veterinarian_id' => $vet->id,
                'examination_date' => '2026-03-'.str_pad((string) $index, 2, '0', STR_PAD_LEFT),
                'diagnosis' => 'Routine checkup '.$index,
                'procedure_cost' => 100,
                'payment_status' => 'pending',
            ]);
        }

        $this->get(route('visits.index', ['search' => 'Buddy']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 15)
                ->where('visits.total', 16)
                ->where('filters.search', 'Buddy')
                ->where('visits.next_page_url', fn (?string $url) => str_contains($url ?? '', 'search=Buddy')));

        $this->get(route('visits.index', ['search' => 'Buddy', 'page' => 2]))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 1)
                ->where('visits.current_page', 2)
                ->where('visits.total', 16));
    }

    public function test_visit_edit_page_shows_the_visit_and_treatments(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 150,
            'payment_status' => 'pending',
        ]);
        Treatment::create([
            'visit_id' => $visit->id,
            'treatment_given' => 'Vaccine',
            'description' => 'Annual booster dose',
            'cost' => 150,
        ]);

        $this->get(route('admin.visits.edit', $visit))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('admin/edit-visit')
                ->where('visit.id', $visit->id)
                ->where('visit.procedure_cost', '150.00')
                ->where('visit.total_cost', '300.00')
                ->has('visit.treatments', 1)
                ->where('visit.treatments.0.description', 'Annual booster dose')
                ->has('pets', 1)
                ->has('veterinarians', 1));
    }

    public function test_visit_update_saves_fields_and_replaces_treatments(): void
    {
        $pet = $this->setupPet();
        $newPet = Pet::create([
            'owner_id' => $pet->owner_id,
            'name' => 'Poppy',
            'species' => 'Cat',
        ]);
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $newVet = Veterinarian::create(['name' => 'Dr. B']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => '999.00',
            'payment_status' => 'pending',
        ]);
        $oldTreatment = Treatment::create([
            'visit_id' => $visit->id,
            'treatment_given' => 'Old treatment',
            'cost' => 100,
        ]);

        $this->put(route('admin.visits.update', $visit), [
            'pet_id' => $newPet->id,
            'veterinarian_id' => $newVet->id,
            'examination_date' => '2026-02-02',
            'diagnosis' => 'Updated diagnosis',
            'procedure_cost' => 999,
            'payment_status' => 'paid',
            'treatments_submitted' => 1,
            'treatments' => [
                ['treatment_given' => 'New treatment', 'description' => 'Updated treatment details', 'cost' => 75],
                ['treatment_given' => 'Follow-up', 'cost' => 25],
            ],
        ])->assertRedirect(route('visits.index'));

        $this->assertDatabaseHas('medical_visits', [
            'id' => $visit->id,
            'pet_id' => $newPet->id,
            'veterinarian_id' => $newVet->id,
            'diagnosis' => 'Updated diagnosis',
            'procedure_cost' => '999.00',
            'payment_status' => 'pending',
        ]);
        $this->assertSame(
            '2026-02-02',
            MedicalVisit::findOrFail($visit->id)->examination_date->format('Y-m-d'),
        );
        $this->assertDatabaseMissing('treatments', ['id' => $oldTreatment->id]);
        $this->assertDatabaseHas('treatments', [
            'visit_id' => $visit->id,
            'treatment_given' => 'New treatment',
            'description' => 'Updated treatment details',
            'cost' => 75,
        ]);
        $this->assertDatabaseHas('treatments', [
            'visit_id' => $visit->id,
            'treatment_given' => 'Follow-up',
            'cost' => 25,
        ]);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.procedure_cost', '999.00')
                ->where('visits.data.0.total_cost', '1099.00'));
    }

    public function test_visit_update_can_remove_all_treatments(): void
    {
        $pet = $this->setupPet();
        $vet = Veterinarian::create(['name' => 'Dr. A']);
        $visit = MedicalVisit::create([
            'pet_id' => $pet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 100,
            'payment_status' => 'pending',
        ]);
        Treatment::create([
            'visit_id' => $visit->id,
            'treatment_given' => 'Old treatment',
            'cost' => 100,
        ]);

        $this->put(route('admin.visits.update', $visit), [
            'treatments_submitted' => 1,
            'procedure_cost' => 25,
        ])->assertRedirect(route('visits.index'));

        $this->assertDatabaseMissing('treatments', ['visit_id' => $visit->id]);
        $this->assertDatabaseHas('medical_visits', [
            'id' => $visit->id,
            'procedure_cost' => '25.00',
        ]);
        $this->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->where('visits.data.0.total_cost', '25.00'));
    }

    public function test_species_is_trimmed(): void
    {
        $pet = $this->setupPet();

        $this->put("/pets/{$pet->id}", [
            'species' => '  Cat  ',
        ]);

        $this->assertDatabaseHas('pets', ['species' => 'Cat']);
    }

    public function test_user_cannot_create_a_visit_for_another_users_pet(): void
    {
        $otherOwner = PetOwner::create(['name' => 'Other Owner', 'phone' => null]);
        $otherPet = $otherOwner->pets()->create(['name' => 'Other pet', 'species' => 'Cat']);
        $vet = Veterinarian::create(['vet_doctor_name' => 'Dr. A']);

        $this->actingAs(User::factory()->create())
            ->post(route('admin.visits.store'), [
                'pet_id' => $otherPet->id,
                'veterinarian_id' => $vet->id,
                'examination_date' => '2026-01-01',
                'diagnosis' => 'Routine checkup',
                'procedure_cost' => 100,
            ])->assertForbidden();

        $this->assertDatabaseCount('medical_visits', 0);
    }

    public function test_pet_owner_sees_only_their_visits_and_cannot_edit_them(): void
    {
        $ownerUser = User::factory()->create();
        $ownOwner = PetOwner::create([
            'user_id' => $ownerUser->id,
            'name' => $ownerUser->name,
            'phone' => null,
        ]);
        $ownPet = $ownOwner->pets()->create(['name' => 'Buddy', 'species' => 'Dog']);
        $otherUser = User::factory()->create();
        $otherOwner = PetOwner::create([
            'user_id' => $otherUser->id,
            'name' => 'Other Owner',
            'phone' => null,
        ]);
        $otherPet = $otherOwner->pets()->create(['name' => 'Other pet', 'species' => 'Cat']);
        $vet = Veterinarian::create(['vet_doctor_name' => 'Dr. A']);
        $ownVisit = MedicalVisit::create([
            'pet_id' => $ownPet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-01',
            'diagnosis' => 'Routine checkup',
            'procedure_cost' => 500,
            'payment_status' => 'pending',
        ]);
        $otherVisit = MedicalVisit::create([
            'pet_id' => $otherPet->id,
            'veterinarian_id' => $vet->id,
            'examination_date' => '2026-01-02',
            'diagnosis' => 'Other pet visit',
            'procedure_cost' => 250,
            'payment_status' => 'pending',
        ]);

        $this->actingAs($ownerUser)
            ->get(route('visits.index'))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('visits/index')
                ->has('visits.data', 1)
                ->where('visits.data.0.id', $ownVisit->id)
                ->where('isAdmin', false));
        $this->get(route('visits.index', ['search' => 'Other pet']))
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->has('visits.data', 1)
                ->where('visits.data.0.id', $ownVisit->id));
        $this->get(route('visits.index', ['date_from' => '2026-01-01', 'date_to' => '2026-01-01']))
            ->assertInertia(fn (AssertableInertia $page) => $page->has('visits.data', 1));
        $this->get(route('visits.show', $ownVisit))
            ->assertOk()
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('visits/show')
                ->where('visit.pet.name', 'Buddy'));
        $this->get(route('visits.show', $otherVisit))->assertNotFound();

        $this->put(route('admin.visits.update', $ownVisit), [
            'diagnosis' => 'Owner cannot change this',
        ])->assertForbidden();

        $this->get(route('admin.visits.edit', $ownVisit))->assertForbidden();
    }
}
