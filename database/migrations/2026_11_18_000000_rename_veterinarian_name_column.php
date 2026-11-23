<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasColumn('veterinarians', 'name') && ! Schema::hasColumn('veterinarians', 'vet_doctor_name')) {
            Schema::table('veterinarians', function (Blueprint $table) {
                $table->renameColumn('name', 'vet_doctor_name');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('veterinarians', 'vet_doctor_name') && ! Schema::hasColumn('veterinarians', 'name')) {
            Schema::table('veterinarians', function (Blueprint $table) {
                $table->renameColumn('vet_doctor_name', 'name');
            });
        }
    }
};
