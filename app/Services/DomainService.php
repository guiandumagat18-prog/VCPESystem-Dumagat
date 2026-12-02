<?php

namespace App\Services;

use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;

class DomainService
{
    public function __construct(private VisitService $visitService) {}

    /* ---------------- Sanitizers ---------------- */

    private function sanitizeText(?string $value): ?string
    {
        return $value === null ? null : trim(strip_tags($value));
    }

    private function sanitizePhone(?string $value): ?string
    {
        return $value === null ? null : preg_replace('/[^0-9+]/', '', trim($value));
    }

    /* ---------------- Pet Owner ---------------- */

    public function createOwner(array $data): PetOwner
    {
        $data['name'] = $this->sanitizeText($data['name']);
        $data['phone'] = $this->sanitizePhone($data['phone'] ?? null);

        return DB::transaction(fn () => PetOwner::create($data));
    }

    /* ---------------- Pet ---------------- */

    public function createPet(array $data): Pet
    {
        $user = Auth::user();
        $ownerName = $this->sanitizeText($data['owner_name'] ?? $user?->name ?? '');

        return DB::transaction(function () use ($data, $ownerName, $user) {
            $owner = $user?->is_admin && isset($data['owner_id'])
                ? PetOwner::findOrFail($data['owner_id'])
                : $user?->petOwner;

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
        if (isset($data['name'])) {
            $data['name'] = $this->sanitizeText($data['name']);
        }
        if (isset($data['species'])) {
            $data['species'] = $this->sanitizeText($data['species']);
        }
        if (array_key_exists('breed', $data)) {
            $data['breed'] = $this->sanitizeText($data['breed']);
        }

        return DB::transaction(function () use ($pet, $data) {
            $pet->update($data);

            return $pet->fresh();
        });
    }

    /* ---------------- Medical Visit ---------------- */

    public function createVisit(array $data): MedicalVisit
    {
        return $this->visitService->createVisit($data);
    }

    public function updateVisit(MedicalVisit $visit, array $data): MedicalVisit
    {
        return $this->visitService->updateVisit($visit, $data);
    }
}
