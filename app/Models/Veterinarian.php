<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Veterinarian extends Model
{
    protected $fillable = ['name', 'vet_doctor_name', 'specialization'];

    public function setNameAttribute(?string $value): void
    {
        $this->attributes['vet_doctor_name'] = $value;
    }

    public function getNameAttribute(): ?string
    {
        return $this->attributes['vet_doctor_name'] ?? $this->attributes['name'] ?? null;
    }

    public function medicalVisits()
    {
        return $this->hasMany(MedicalVisit::class);
    }
}
