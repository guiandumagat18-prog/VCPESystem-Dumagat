<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PetOwner extends Model
{
    protected $fillable = ['user_id', 'name', 'phone'];

    public function user()
    {
        return $this->belongsTo(\App\Models\User::class);
    }

    public function pets()
    {
        return $this->hasMany(Pet::class, 'owner_id');
    }
}