<?php

namespace App\Services;

use App\Models\MedicalVisit;
use App\Models\Pet;
use Illuminate\Support\Facades\DB;

class VisitService
{
    // -------------------------------------------------------------------------
    // Sanitizers
    // -------------------------------------------------------------------------

    private function trimText(?string $value): ?string
    {
        return $value === null ? null : trim(strip_tags($value));
    }

    private function stripPhone(?string $value): ?string
    {
        return $value === null ? null : preg_replace('/[^0-9+]/', '', trim($value));
    }

    private function asMoney(mixed $value): float
    {
        return round((float) $value, 2);
    }

    // -------------------------------------------------------------------------
    // Business Rules
    // -------------------------------------------------------------------------

    /**
     * Verify that the given pet actually belongs to the given owner.
     * Throws \InvalidArgumentException on mismatch.
     */
    private function assertPetOwnership(int $petId, int $ownerId): Pet
    {
        $pet = Pet::with('owner')->findOrFail($petId); // sala need further optimization

        if ((int) $pet->owner_id !== $ownerId) {
            throw new \InvalidArgumentException(
                'The selected pet does not belong to the selected owner.'
            );
        }

        return $pet;
    }

    /**
     * Reject blank diagnosis notes.
     */
    private function assertDiagnosis(string $diagnosis): string
    {
        $sanitized = $this->trimText($diagnosis) ?? '';

        if ($sanitized === '') {
            throw new \InvalidArgumentException(
                'A visit cannot be saved without diagnosis notes.'
            );
        }

        return $sanitized;
    }

    // -------------------------------------------------------------------------
    // Public API
    // -------------------------------------------------------------------------

    /**
     * Create a new MedicalVisit with its treatments.
     *
     * Expected keys in $data:
     *   pet_id, owner_id, veterinarian_id, examination_date,
     *   diagnosis, procedure_cost, payment_status,
     *   treatments[] => [treatment_given, cost]
     */
    public function createVisit(array $data): MedicalVisit
    {
        return DB::transaction(function () use ($data) {
            // Business rule: ownership check
            $this->assertPetOwnership((int) $data['pet_id'], (int) $data['owner_id']);

            // Business rule: diagnosis must not be empty
            $data['diagnosis'] = $this->assertDiagnosis($data['diagnosis'] ?? '');

            // Sanitize species / breed via the pet relationship (read-only here, no mutation needed)
            // The service does not mutate the pet — sanitization is at pet-creation time.

            $treatments = $data['treatments'] ?? [];
            unset($data['treatments'], $data['owner_id'], $data['treatments_submitted']);

            $data['procedure_cost'] = $this->asMoney($data['procedure_cost'] ?? 0);
            $data['payment_status'] = 'pending';

            $visit = MedicalVisit::create($data);

            foreach ($treatments as $t) {
                $visit->treatments()->create([
                    'treatment_given' => $this->trimText($t['treatment_given']),
                    'cost'            => $this->asMoney($t['cost'] ?? 0),
                ]);
            }

            // Business rule: auto-calculate total cost from treatments when present
            if (! empty($treatments)) {
                $visit->procedure_cost = $visit->treatments()->sum('cost');
                $visit->save();
            }

            return $visit->load('pet.owner', 'veterinarian', 'treatments'); // sala need further optimization
        });
    }

    // -------------------------------------------------------------------------
    // Helper: sanitize phone (used when creating/updating owners via admin)
    // -------------------------------------------------------------------------

    public function sanitizePhone(?string $phone): ?string
    {
        return $this->stripPhone($phone);
    }
}
