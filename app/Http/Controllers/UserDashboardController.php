<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserDashboardController extends Controller
{
    public function __invoke(Request $request): Response
    {
        $user = $request->user();

        // Load the user's linked PetOwner with their pets and each pet's recent visits
        $petOwner = $user->petOwner()->with([
            'pets.medicalVisits' => function ($query) {
                $query->with('veterinarian:id,name')
                      ->latest('examination_date')
                      ->latest('id')
                      ->limit(5);
            },
        ])->first();

        // Shape pets for the frontend
        $pets = collect();
        $recentVisits = collect();

        if ($petOwner) {
            $pets = $petOwner->pets->map(fn ($pet) => [
                'id'      => $pet->id,
                'name'    => $pet->name,
                'species' => $pet->species,
                'breed'   => $pet->breed,
            ]);

            // Flatten all visits across all pets, sorted by date desc, take 10
            $recentVisits = $petOwner->pets
                ->flatMap(fn ($pet) => $pet->medicalVisits->map(fn ($visit) => [
                    'id'               => $visit->id,
                    'examination_date' => $visit->examination_date->format('Y-m-d'),
                    'diagnosis'        => $visit->diagnosis,
                    'procedure_cost'   => (string) $visit->procedure_cost,
                    'payment_status'   => $visit->payment_status,
                    'pet_name'         => $pet->name,
                    'veterinarian'     => $visit->veterinarian?->name ?? 'Unknown',
                ]))
                ->sortByDesc('examination_date')
                ->values()
                ->take(10);
        }

        return Inertia::render('user/dashboard', [
            'userName'     => $user->name,
            'pets'         => $pets->values(),
            'recentVisits' => $recentVisits->values(),
        ]);
    }
}
