<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreMedicalVisitRequest;
use App\Http\Requests\UpdateMedicalVisitRequest;
use App\Models\MedicalVisit;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Models\Veterinarian;
use App\Services\VisitService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class AdminVisitController extends Controller
{
    public function __construct(private VisitService $visitService) {}

    /**
     * Show the create-visit form.
     * Passes all owners (each with their pets) and all veterinarians.
     */
    public function create(): Response
    {
        $owners = PetOwner::query() // correct
            ->with(['pets' => fn ($q) => $q->orderBy('name')->select(['id', 'owner_id', 'name', 'species', 'breed'])])
            ->orderBy('name')
            ->get(['id', 'name', 'phone']);

        $veterinarians = Veterinarian::orderBy('vet_doctor_name')->get(['id', 'vet_doctor_name as name', 'specialization']); // correct

        return Inertia::render('admin/create-visit', compact('owners', 'veterinarians'));
    }

    /**
     * Persist the new visit through VisitService (which enforces business rules).
     */
    public function store(StoreMedicalVisitRequest $request)
    {
        $validated = $request->validated();
        $validated['owner_id'] ??= Pet::findOrFail($validated['pet_id'])->owner_id;

        try {
            $this->visitService->createVisit($validated);
        } catch (\InvalidArgumentException $e) {
            return back()->withErrors(['general' => $e->getMessage()])->withInput();
        }

        return redirect()
            ->route('admin.dashboard')
            ->with('success', 'Medical visit recorded successfully.');
    }

    public function edit(MedicalVisit $visit): Response
    {
        $visit->load('treatments');

        return Inertia::render('admin/edit-visit', [
            'visit' => [
                'id' => $visit->id,
                'pet_id' => $visit->pet_id,
                'veterinarian_id' => $visit->veterinarian_id,
                'examination_date' => $visit->examination_date->format('Y-m-d'),
                'diagnosis' => $visit->diagnosis,
                'procedure_cost' => (string) $visit->procedure_cost,
                'total_cost' => $this->visitService->calculateTotalCost(
                    $visit->procedure_cost,
                    $visit->treatments->map(fn ($treatment) => ['cost' => $treatment->cost])->all(),
                ),
                'treatments' => $visit->treatments->map(fn ($treatment) => [
                    'treatment_given' => $treatment->treatment_given,
                    'description' => $treatment->description,
                    'cost' => (string) $treatment->cost,
                ])->values(),
            ],
            'pets' => Pet::with('owner')->orderBy('name')->get(['id', 'owner_id', 'name']),
            'veterinarians' => Veterinarian::orderBy('vet_doctor_name')->get(['id', 'vet_doctor_name as name']),
        ]);
    }

    public function update(UpdateMedicalVisitRequest $request, MedicalVisit $visit)
    {
        $validated = $request->validated();
        $pet = Pet::findOrFail($validated['pet_id'] ?? $visit->pet_id);
        $validated['owner_id'] = $pet->owner_id;

        try {
            $this->visitService->updateVisit($visit, $validated);
        } catch (\InvalidArgumentException $exception) {
            return back()->withErrors(['general' => $exception->getMessage()])->withInput();
        }

        return redirect()->route('visits.index')->with('success', 'Medical visit updated successfully.');
    }

    public function updatePaymentStatus(Request $request, MedicalVisit $visit)
    {
        $request->validate([
            'payment_status' => ['required', 'in:paid'],
        ]);

        try {
            $this->visitService->markAsPaid($visit);
        } catch (\InvalidArgumentException $exception) {
            return back()->withErrors(['payment_status' => $exception->getMessage()]);
        }

        return back()->with('success', 'Payment marked as paid successfully.');
    }
}
