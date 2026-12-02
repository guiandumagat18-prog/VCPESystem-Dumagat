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

    private function asMoneyCents(mixed $value): int
    {
        if ($value === null || (is_string($value) && trim($value) === '')) {
            return 0;
        }

        if (! is_string($value) && ! is_int($value) && ! is_float($value)) {
            throw new \InvalidArgumentException('Costs must be valid non-negative amounts.');
        }

        $value = trim((string) $value);
        if (! preg_match('/^\d+(?:\.\d{1,2})?$/D', $value)) {
            throw new \InvalidArgumentException('Costs must be valid non-negative amounts with up to two decimals.');
        }

        [$whole, $fraction] = array_pad(explode('.', $value, 2), 2, '');
        $whole = ltrim($whole, '0') ?: '0';
        if (strlen($whole) > 8) {
            throw new \InvalidArgumentException('An individual treatment cost cannot exceed 99,999,999.99.');
        }

        $cents = ((int) $whole * 100) + (int) str_pad($fraction, 2, '0');
        if ($cents > 9_999_999_999) {
            throw new \InvalidArgumentException('An individual treatment cost cannot exceed 99,999,999.99.');
        }

        return $cents;
    }

    public function calculateTotalCost(mixed $procedureCost, array $treatments): string
    {
        $totalCents = $this->asMoneyCents($procedureCost);

        foreach ($treatments as $treatment) {
            $cost = is_array($treatment) ? ($treatment['cost'] ?? null) : $treatment->cost;
            $totalCents += $this->asMoneyCents($cost);
        }

        return $this->formatCents($totalCents);
    }

    private function formatCents(int $cents): string
    {
        return intdiv($cents, 100).'.'.str_pad((string) ($cents % 100), 2, '0', STR_PAD_LEFT);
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
     *   diagnosis, payment_status,
     *   treatments[] => [treatment_given, cost]
     */
    public function createVisit(array $data): MedicalVisit
    {
        return DB::transaction(function () use ($data) {
            Pet::findOrFail($data['pet_id']);
            if (isset($data['owner_id'])) {
                $this->assertPetOwnership((int) $data['pet_id'], (int) $data['owner_id']);
            }

            $data['diagnosis'] = $this->assertDiagnosis($data['diagnosis'] ?? '');
            $treatments = $data['treatments'] ?? [];
            $procedureCost = $this->formatCents($this->asMoneyCents($data['procedure_cost'] ?? '0'));
            $this->calculateTotalCost($procedureCost, $treatments);
            unset($data['treatments'], $data['owner_id'], $data['treatments_submitted']);

            $data['procedure_cost'] = $procedureCost;
            $data['payment_status'] = 'pending';

            $visit = MedicalVisit::create($data);

            foreach ($treatments as $t) {
                $visit->treatments()->create([
                    'treatment_given' => $this->trimText($t['treatment_given']),
                    'description' => $this->trimText($t['description'] ?? null),
                    'cost' => $this->formatCents($this->asMoneyCents($t['cost'] ?? null)),
                ]);
            }

            return $visit->load('pet.owner', 'veterinarian', 'treatments');
        });
    }

    public function updateVisit(MedicalVisit $visit, array $data): MedicalVisit
    {
        return DB::transaction(function () use ($visit, $data) {
            $replaceTreatments = (bool) ($data['treatments_submitted'] ?? false);
            $treatments = $data['treatments'] ?? [];
            $procedureCost = array_key_exists('procedure_cost', $data)
                ? $this->formatCents($this->asMoneyCents($data['procedure_cost']))
                : (string) $visit->procedure_cost;
            unset($data['treatments'], $data['treatments_submitted']);
            $currentTreatments = $replaceTreatments
                ? $treatments
                : $visit->treatments()->get(['cost'])->map(fn ($treatment) => ['cost' => $treatment->cost])->all();
            $this->calculateTotalCost($procedureCost, $currentTreatments);
            $data['procedure_cost'] = $procedureCost;

            if (isset($data['pet_id'], $data['owner_id'])) {
                $this->assertPetOwnership((int) $data['pet_id'], (int) $data['owner_id']);
            }

            unset($data['owner_id']);

            if (isset($data['diagnosis'])) {
                $data['diagnosis'] = $this->assertDiagnosis($data['diagnosis']);
            }
            $visit->update($data);

            if ($replaceTreatments) {
                $visit->treatments()->delete();

                foreach ($treatments as $treatment) {
                    $visit->treatments()->create([
                        'treatment_given' => $this->trimText($treatment['treatment_given']),
                        'description' => $this->trimText($treatment['description'] ?? null),
                        'cost' => $this->formatCents($this->asMoneyCents($treatment['cost'] ?? null)),
                    ]);
                }

            }

            $visit->save();

            return $visit->fresh()->load('pet.owner', 'veterinarian', 'treatments');
        });
    }

    public function markAsPaid(MedicalVisit $visit): MedicalVisit
    {
        return DB::transaction(function () use ($visit) {
            $lockedVisit = MedicalVisit::query()->lockForUpdate()->findOrFail($visit->id);

            if ($lockedVisit->payment_status !== 'pending') {
                throw new \InvalidArgumentException('Only pending examinations can be marked as paid.');
            }

            $lockedVisit->update([
                'payment_status' => 'paid',
                'paid_at' => now()->toDateString(),
            ]);

            return $lockedVisit->fresh();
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
