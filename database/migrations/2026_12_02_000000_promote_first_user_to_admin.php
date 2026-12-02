<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Promote the earliest registered user to admin, only when no admin exists yet.
     */
    public function up(): void
    {
        if (DB::table('users')->where('is_admin', true)->exists()) {
            return;
        }

        $firstId = DB::table('users')->orderBy('id')->value('id');

        if ($firstId !== null) {
            DB::table('users')->where('id', $firstId)->update(['is_admin' => true]);
        }
    }

    public function down(): void
    {
        // Intentionally left empty: demoting users automatically is unsafe.
    }
};
