<?php

namespace App\Http\Controllers;

use App\Models\MedicalVisit;
use App\Services\VisitService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class UserDashboardController extends Controller
{
    public function __construct(private VisitService $visitService) {}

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
                'treatments:id,visit_id,treatment_given,description,cost',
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
                'paid_at',
            ])
            ->map(fn (MedicalVisit $visit) => [
                'id' => $visit->id,
                'examination_date' => $visit->examination_date->format('Y-m-d'),
                'diagnosis' => $visit->diagnosis,
                'procedure_cost' => (string) $visit->procedure_cost,
                'total_cost' => $this->visitService->calculateTotalCost(
                    $visit->procedure_cost,
                    $visit->treatments->map(fn ($treatment) => ['cost' => $treatment->cost])->all(),
                ),
                'payment_status' => $visit->payment_status,
                'paid_at' => $visit->paid_at?->format('Y-m-d'),
                'pet_name' => $visit->pet?->name ?? 'Unknown',
                'veterinarian' => $visit->veterinarian?->vet_doctor_name ?? 'Unknown',
                'treatments' => $visit->treatments->map(fn ($treatment) => [
                    'name' => $treatment->treatment_given,
                    'description' => $treatment->description,
                    'cost' => (string) $treatment->cost,
                ])->values(),
            ]);

        return Inertia::render('user/dashboard', [
            'userName' => $user->name,
            'pets' => $pets,
            'recentVisits' => $recentVisits->values(),
        ]);
    }
}
