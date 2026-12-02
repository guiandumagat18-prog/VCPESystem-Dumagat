<?php

namespace App\Http\Controllers;

use App\Http\Requests\StorePetRequest;
use App\Http\Requests\UpdatePetRequest;
use App\Models\Pet;
use App\Models\PetOwner;
use App\Services\DomainService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class PetController extends Controller
{
    public function __construct(private DomainService $service) {}

    public function index(Request $request): Response
    {
        $validated = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
        ]);
        $search = trim($validated['search'] ?? '');
        $query = $this->petsFor($request);

        if ($search !== '') {
            $query->where(function ($builder) use ($search) {
                $builder->where('name', 'like', '%'.$search.'%')
                    ->orWhere('species', 'like', '%'.$search.'%')
                    ->orWhere('breed', 'like', '%'.$search.'%');
            });
        }

        $pets = $query->with('owner')->orderBy('name')->paginate(15)->withQueryString();

        return Inertia::render('pets/index', [
            'pets' => $pets,
            'filters' => ['search' => $search],
        ]);
    }

    public function create(Request $request): Response
    {
        $owners = PetOwner::query()
            ->when(! $request->user()->is_admin, fn ($query) => $query->where('user_id', $request->user()->id))
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('pets/create', compact('owners'));
    }

    public function store(StorePetRequest $request)
    {
        $data = $request->validated();
        if (! $request->user()->is_admin) {
            unset($data['owner_id']);
        }

        $this->service->createPet($data);

        return redirect()->route('pets.index')->with('success', 'Pet created successfully.');
    }

    public function edit(Request $request, Pet $pet): Response
    {
        $pet = $this->petsFor($request)->whereKey($pet->id)->firstOrFail();
        $owners = PetOwner::query()
            ->when(! $request->user()->is_admin, fn ($query) => $query->where('user_id', $request->user()->id))
            ->orderBy('name')
            ->get(['id', 'name']);

        return Inertia::render('pets/edit', [
            'pet' => $pet,
            'owners' => $owners,
        ]);
    }

    public function update(UpdatePetRequest $request, Pet $pet)
    {
        $pet = $this->petsFor($request)->whereKey($pet->id)->firstOrFail();
        $data = $request->validated();
        if (! $request->user()->is_admin) {
            unset($data['owner_id']);
        }

        $this->service->updatePet($pet, $data);

        return redirect()->route('pets.index')->with('success', 'Pet updated successfully.');
    }

    public function destroy(Request $request, Pet $pet)
    {
        abort_unless($request->user()->is_admin, 403);

        $pet = $this->petsFor($request)->whereKey($pet->id)->firstOrFail();
        $pet->delete();

        return redirect()->route('pets.index')->with('success', 'Pet deleted successfully.');
    }

    private function petsFor(Request $request)
    {
        $pets = Pet::query();

        if (! $request->user()->is_admin) {
            $pets->whereHas('owner', fn ($query) => $query->where('user_id', $request->user()->id));
        }

        return $pets;
    }
}
