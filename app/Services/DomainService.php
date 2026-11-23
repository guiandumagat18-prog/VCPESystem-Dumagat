<?php

namespace App\Services;

use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DomainService
{
    /* ---------------- Sanitizers ---------------- */

    private function sanitizeText(?string $value): ?string
    {
        return $value === null ? null : trim(strip_tags($value));
    }

    private function sanitizePhone(?string $value): ?string
    {
        return $value === null ? null : preg_replace('/[^0-9+]/', '', trim($value));
    }

    private function formatMoney($value): float
    {
        return round((float) $value, 2);
    }

    /* ---------------- Pet Owner ---------------- */

    public function createOwner(array $data): PetOwner
    {
        $data['name'] = $this->sanitizeText($data['name']);
        $data['phone'] = $this->sanitizePhone($data['phone'] ?? null);

        return DB::transaction(fn() => PetOwner::create($data));
    }

    /* ---------------- Pet ---------------- */

    public function createPet(array $data): Pet
    {
        $ownerName = $this->sanitizeText($data['owner_name']);
        $user = Auth::user();

        return DB::transaction(function () use ($data, $ownerName, $user) {
            $owner = $user?->petOwner;

            if ($owner === null) {
                $ownerQuery = PetOwner::query()
                    ->whereRaw('LOWER(name) = ?', [mb_strtolower($ownerName)]); // Str::lower()

                if ($user !== null) {
                    $ownerQuery->where(fn ($query) => $query
                        ->whereNull('user_id')
                        ->orWhere('user_id', $user->id));
                }

                $owner = $ownerQuery->first();
            }

            if ($owner === null) {
                $owner = PetOwner::create([
                    'user_id' => $user?->id,
                    'name' => $ownerName,
                    'phone' => null,
                ]);
            } elseif ($user !== null && $owner->user_id === null) {
                $owner->user_id = $user->id;
                $owner->save();
            }

            return Pet::create([
                'owner_id' => $owner->id,
                'name' => $this->sanitizeText($data['name']),
                'species' => $this->sanitizeText($data['species']),
                'breed' => $this->sanitizeText($data['breed'] ?? null),
            ]);
        });
    }

    public function updatePet(Pet $pet, array $data): Pet
    {
        if (isset($data['name'])) $data['name'] = $this->sanitizeText($data['name']);
        if (isset($data['species'])) $data['species'] = $this->sanitizeText($data['species']);
        if (array_key_exists('breed', $data)) $data['breed'] = $this->sanitizeText($data['breed']);

        return DB::transaction(function () use ($pet, $data) {
            $pet->update($data);
            return $pet->fresh();
        });
    }

    /* ---------------- Medical Visit ---------------- */

    public function createVisit(array $data): MedicalVisit
    {
        return DB::transaction(function () use ($data) {
            // Business rule: confirm pet ownership
            $pet = Pet::with('owner')->findOrFail($data['pet_id']);
            if (! $pet->owner) {
                throw new \RuntimeException('Pet has no registered owner; cannot create visit.');
            }

            // Business rule: no visit without diagnosis
            $diagnosis = $this->sanitizeText($data['diagnosis'] ?? '');
            if ($diagnosis === '') {
                throw new \InvalidArgumentException('Diagnosis notes are required.');
            }

            $treatments = $data['treatments'] ?? [];
            unset($data['treatments']);

            $data['diagnosis'] = $diagnosis;
            $data['payment_status'] = 'pending';
            $visit = MedicalVisit::create($data);

            foreach ($treatments as $t) {
                $visit->treatments()->create([
                    'treatment_given' => $this->sanitizeText($t['treatment_given']),
                    'cost' => $this->formatMoney($t['cost'] ?? 0),
                ]);
            }

            if (! empty($treatments)) {
                $visit->procedure_cost = $visit->treatments()->sum('cost');
                $visit->save();
            }

            return $visit->load('pet.owner', 'veterinarian', 'treatments');
        });
    }

    public function updateVisit(MedicalVisit $visit, array $data): MedicalVisit
    {
        return DB::transaction(function () use ($visit, $data) {
            $replaceTreatments = (bool) ($data['treatments_submitted'] ?? false);
            unset($data['treatments_submitted']);
            $treatments = $data['treatments'] ?? [];
            unset($data['treatments']);

            if (isset($data['diagnosis'])) {
                $data['diagnosis'] = $this->sanitizeText($data['diagnosis']);
                if ($data['diagnosis'] === '') {
                    throw new \InvalidArgumentException('Diagnosis notes cannot be empty.');
                }
            }

            $visit->update($data);

            if ($replaceTreatments) {
                $visit->treatments()->delete();

                foreach ($treatments as $treatment) {
                    $visit->treatments()->create([
                        'treatment_given' => $this->sanitizeText($treatment['treatment_given']),
                        'cost' => $this->formatMoney($treatment['cost'] ?? 0),
                    ]);
                }

                if (! empty($treatments)) {
                    $visit->procedure_cost = $visit->treatments()->sum('cost');
                    $visit->save();
                }
            }

            return $visit->fresh()->load('pet.owner', 'veterinarian', 'treatments');
        });
    }
}
