<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Models\Veterinarian;
use Inertia\Inertia;
use Inertia\Response;

class AdminDashboardController extends Controller
{
    public function __invoke(): Response
    {
        $totalRevenue = MedicalVisit::where('payment_status', 'paid')->sum('procedure_cost'); // sala need further optimization

        $stats = [
            'total_pets' => Pet::count(),
            'total_visits' => MedicalVisit::count(),
            'total_revenue' => (float) $totalRevenue,
            'total_owners' => PetOwner::count(),
            'total_vets' => Veterinarian::count(),
        ];

        $recentVisits = MedicalVisit::query()
            ->with(['pet.owner', 'veterinarian', 'treatments']) // sala need further optimization
            ->latest('id')
            ->limit(10)
            ->get(['id', 'pet_id', 'veterinarian_id', 'examination_date', 'diagnosis', 'procedure_cost', 'payment_status'])
            ->map(fn (MedicalVisit $v) => [
                'id' => $v->id,
                'examination_date' => $v->examination_date->format('Y-m-d'),
                'diagnosis' => $v->diagnosis,
                'procedure_cost' => (string) $v->procedure_cost,
                'payment_status' => $v->payment_status,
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
