<?php

namespace App\Http\Controllers;

use App\Models\Veterinarian;
use Inertia\Inertia;
use Inertia\Response;

class VeterinarianController extends Controller
{
    public function index(): Response
    {
        $veterinarians = Veterinarian::query()
            ->orderBy('id')
            ->get()
            ->map(fn (Veterinarian $veterinarian) => [
                'id' => $veterinarian->id,
                'name' => $veterinarian->name,
                'specialization' => $veterinarian->specialization,
            ])
            ->values();

        return Inertia::render('veterinarians/index', [
            'veterinarians' => $veterinarians,
        ]);
    }
}
