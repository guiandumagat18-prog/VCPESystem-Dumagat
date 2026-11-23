<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePetRequest;
use App\Http\Requests\UpdatePetRequest;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Services\DomainService;
use Inertia\Inertia;
use Inertia\Response;

class PetController extends Controller
{
    public function __construct(private DomainService $service) {}

    public function index(): Response
    {
        // Ensure your Pet model has an 'owner' relationship defined
        $pets = Pet::with('owner')->paginate(15);
        return Inertia::render('pets/index', compact('pets'));
    }

    public function create(): Response
    {
        $owners = PetOwner::query()->orderBy('name')->get(['id', 'name']);
        return Inertia::render('pets/create', compact('owners'));
    }

    public function store(StorePetRequest $request)
    {
        $this->service->createPet($request->validated());
        return redirect()->route('pets.index')->with('success', 'Pet created successfully.');
    }

    public function edit(Pet $pet): Response
    {
        $owners = PetOwner::query()->orderBy('name')->get(['id', 'name']);
        
        return Inertia::render('pets/edit', [
            'pet' => $pet,
            'owners' => $owners,
        ]);
    }

    public function update(UpdatePetRequest $request, Pet $pet)
    {
        $this->service->updatePet($pet, $request->validated());
        return redirect()->route('pets.index')->with('success', 'Pet updated successfully.');
    }

    // NEW: Added the missing destroy method for full CRUD
    public function destroy(Pet $pet)
    {
        $pet->delete();
        return redirect()->route('pets.index')->with('success', 'Pet deleted successfully.');
    }
}