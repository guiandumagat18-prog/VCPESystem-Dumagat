<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Models\Treatment;
use App\Models\Veterinarian;
use App\Services\VisitService;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(VisitService $visitService): Response
    {
        $procedureRevenue = MedicalVisit::query()
            ->where('payment_status', 'paid')
            ->sum('procedure_cost');
        $treatmentRevenue = Treatment::query()
            ->whereHas('visit', fn ($query) => $query->where('payment_status', 'paid'))
            ->sum('cost');

        $stats = [
            'total_pets' => Pet::count(),
            'total_visits' => MedicalVisit::count(),
            'total_revenue' => (float) $procedureRevenue + (float) $treatmentRevenue,
            'total_owners' => PetOwner::count(),
            'total_vets' => Veterinarian::count(),
        ];

        $recentVisits = MedicalVisit::query()
            ->with(['pet.owner', 'veterinarian', 'treatments']) // sala need further optimization
            ->latest('id')
            ->limit(10)
            ->get(['id', 'pet_id', 'veterinarian_id', 'examination_date', 'diagnosis', 'procedure_cost', 'payment_status', 'paid_at'])
            ->map(fn (MedicalVisit $v) => [
                'id' => $v->id,
                'examination_date' => $v->examination_date->format('Y-m-d'),
                'diagnosis' => $v->diagnosis,
                'procedure_cost' => (string) $v->procedure_cost,
                'total_cost' => $visitService->calculateTotalCost(
                    $v->procedure_cost,
                    $v->treatments->map(fn ($treatment) => ['cost' => $treatment->cost])->all(),
                ),
                'treatments' => $v->treatments->map(fn ($treatment) => [
                    'name' => $treatment->treatment_given,
                    'description' => $treatment->description,
                    'cost' => (string) $treatment->cost,
                ])->values(),
                'payment_status' => $v->payment_status,
                'paid_at' => $v->paid_at?->format('Y-m-d'),
                'pet' => [
                    'name' => $v->pet->name,
                    'species' => $v->pet->species,
                ],
                'owner' => [
                    'name' => $v->pet->owner?->name ?? 'Unknown',
                    'phone' => $v->pet->owner?->phone,
                ],
                'veterinarian' => [
                    'name' => $v->veterinarian->vet_doctor_name,
                ],
                'treatments_count' => $v->treatments->count(),
            ]);

        return Inertia::render('admin/dashboard', compact('stats', 'recentVisits'));
    }
}
