<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\MedicalVisit;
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
    public function store(Request $request)
    {
        //this mus done in ur form request class
        $validated = $request->validate([
            'owner_id' => ['required', 'exists:pet_owners,id'],
            'pet_id' => ['required', 'exists:pets,id'],
            'veterinarian_id' => ['required', 'exists:veterinarians,id'],
            'examination_date' => ['required', 'date'],
            'diagnosis' => ['required', 'string', 'min:5'],
            'procedure_cost' => ['required', 'numeric', 'min:0', 'max:99999999.99', 'decimal:0,2'],
            'treatments' => ['sometimes', 'array'],
            'treatments.*.treatment_given' => ['required_with:treatments', 'string', 'max:255'],
            'treatments.*.cost' => ['required_with:treatments', 'numeric', 'min:0', 'max:99999999.99', 'decimal:0,2'],
        ], [
            'diagnosis.required' => 'A visit cannot be saved without diagnosis notes.',
            'diagnosis.min' => 'Diagnosis notes must be at least 5 characters.',
            'owner_id.required' => 'Please select a pet owner.',
            'pet_id.required' => 'Please select a pet.',
        ]);

        try {
            $this->visitService->createVisit($validated);
        } catch (\InvalidArgumentException $e) {
            return back()->withErrors(['general' => $e->getMessage()])->withInput();
        }

        return redirect()
            ->route('admin.dashboard')
            ->with('success', 'Medical visit recorded successfully.');
    }

    public function updatePaymentStatus(Request $request, MedicalVisit $visit)
    {
        // this must be done in ur form request class
        $validated = $request->validate([
            'payment_status' => ['required', 'in:paid,cancelled'],
        ]);

        if ($visit->payment_status !== 'pending') {
            return back()->withErrors([
                'payment_status' => 'Only pending visits can be marked paid or cancelled.',
            ]);
        }

        // this must be done n ur service class
        $visit->update(['payment_status' => $validated['payment_status']]);

        return back()->with('success', 'Payment status updated successfully.');
    }
}
