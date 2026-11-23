<?php

namespace App\Http\Controllers;

use App\Models\MedicalVisit;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserDashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();
        $owner = $user->petOwner;

        $pets = $owner
            ? $owner->pets()
                ->orderBy('name')
                ->get(['id', 'name', 'species', 'breed'])
            : collect();

        $recentVisits = MedicalVisit::query()
            ->with([
                'pet:id,name,owner_id',
                'veterinarian:id,vet_doctor_name',
            ])
            ->whereHas('pet.owner', fn ($query) => $query->where('user_id', $user->id))
            ->latest('examination_date')
            ->latest('id')
            ->limit(10)
            ->get([
                'id',
                'pet_id',
                'veterinarian_id',
                'examination_date',
                'diagnosis',
                'procedure_cost',
                'payment_status',
            ])
            ->map(fn (MedicalVisit $visit) => [
                'id' => $visit->id,
                'examination_date' => $visit->examination_date->format('Y-m-d'),
                'diagnosis' => $visit->diagnosis,
                'procedure_cost' => (string) $visit->procedure_cost,
                'payment_status' => $visit->payment_status,
                'pet_name' => $visit->pet?->name ?? 'Unknown',
                'veterinarian' => $visit->veterinarian?->vet_doctor_name ?? 'Unknown',
            ]);

        return Inertia::render('user/dashboard', [
            'userName' => $user->name,
            'pets' => $pets,
            'recentVisits' => $recentVisits->values(),
        ]);
    }
}
