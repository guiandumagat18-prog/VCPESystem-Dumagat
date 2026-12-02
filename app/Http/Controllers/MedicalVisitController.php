<?php

namespace App\Http\Controllers;

use App\Models\MedicalVisit;
use App\Services\VisitService;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class MedicalVisitController extends Controller
{
    public function index(Request $request, VisitService $visitService): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:255'],
            'date_from' => ['nullable', 'date'],
            'date_to' => ['nullable', 'date', 'after_or_equal:date_from'],
            'payment_status' => ['nullable', 'in:pending,paid,cancelled'],
        ]);
        $isAdmin = $request->user()->is_admin;
        $filters = [
            'search' => $isAdmin ? trim($validated['search'] ?? '') : '',
            'date_from' => $validated['date_from'] ?? '',
            'date_to' => $validated['date_to'] ?? '',
            'payment_status' => $isAdmin ? ($validated['payment_status'] ?? '') : '',
        ];

        $query = $this->visitsFor($request);
        if ($isAdmin && $filters['search'] !== '') {
            $search = '%'.$filters['search'].'%';
            $query->where(fn (Builder $builder) => $builder
                ->whereHas('pet', fn (Builder $pet) => $pet->where('name', 'like', $search))
                ->orWhereHas('pet.owner', fn (Builder $owner) => $owner->where('name', 'like', $search))
                ->orWhere('diagnosis', 'like', $search)
                ->orWhereHas('treatments', fn (Builder $treatment) => $treatment->where('treatment_given', 'like', $search)));
        }
        if ($filters['date_from'] !== '') {
            $query->whereDate('examination_date', '>=', $filters['date_from']);
        }
        if ($filters['date_to'] !== '') {
            $query->whereDate('examination_date', '<=', $filters['date_to']);
        }
        if ($isAdmin && $filters['payment_status'] !== '') {
            $query->where('payment_status', $filters['payment_status']);
        }

        $visits = $query->with(['pet.owner', 'veterinarian', 'treatments'])
            ->latest('examination_date')
            ->latest('id')
            ->paginate(15)
            ->withQueryString()
            ->through(fn (MedicalVisit $visit) => [
                'id' => $visit->id,
                'examination_date' => $visit->examination_date->format('Y-m-d'),
                'diagnosis' => $visit->diagnosis,
                'procedure_cost' => $visit->procedure_cost,
                'paid_at' => $visit->paid_at?->format('Y-m-d'),
                'total_cost' => $visitService->calculateTotalCost(
                    $visit->procedure_cost,
                    $visit->treatments->map(fn ($treatment) => ['cost' => $treatment->cost])->all(),
                ),
                'payment_status' => $visit->payment_status,
                'treatments' => $visit->treatments->map(fn ($treatment) => [
                    'name' => $treatment->treatment_given,
                    'description' => $treatment->description,
                    'cost' => (string) $treatment->cost,
                ])->values(),
                'pet' => [
                    'name' => $visit->pet->name,
                    'owner' => $visit->pet->owner?->name,
                ],
                'veterinarian' => $visit->veterinarian->vet_doctor_name,
            ]);

        return Inertia::render('visits/index', [
            'visits' => $visits,
            'filters' => $filters,
        ]);
    }

    public function show(Request $request, MedicalVisit $visit, VisitService $visitService): Response
    {
        $visit = $this->visitsFor($request)
            ->with(['pet.owner', 'veterinarian', 'treatments'])
            ->whereKey($visit->id)
            ->firstOrFail();

        return Inertia::render('visits/show', [
            'visit' => [
                'id' => $visit->id,
                'examination_date' => $visit->examination_date->format('Y-m-d'),
                'diagnosis' => $visit->diagnosis,
                'procedure_cost' => (string) $visit->procedure_cost,
                'total_cost' => $visitService->calculateTotalCost(
                    $visit->procedure_cost,
                    $visit->treatments->map(fn ($treatment) => ['cost' => $treatment->cost])->all(),
                ),
                'payment_status' => $visit->payment_status,
                'paid_at' => $visit->paid_at?->format('Y-m-d'),
                'pet' => [
                    'name' => $visit->pet->name,
                    'species' => $visit->pet->species,
                    'breed' => $visit->pet->breed,
                    'owner' => $visit->pet->owner?->name,
                ],
                'veterinarian' => $visit->veterinarian->vet_doctor_name,
                'treatments' => $visit->treatments->map(fn ($treatment) => [
                    'name' => $treatment->treatment_given,
                    'description' => $treatment->description,
                    'cost' => (string) $treatment->cost,
                ])->values(),
            ],
        ]);
    }

    private function visitsFor(Request $request): Builder
    {
        $visits = MedicalVisit::query();

        if (! $request->user()->is_admin) {
            $visits->whereHas('pet.owner', fn ($query) => $query->where('user_id', $request->user()->id));
        }

        return $visits;
    }
}
