<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Promote the account registered with guian@gmail.com to admin.
     */
    public function up(): void
    {
        DB::table('users')
            ->where('email', 'guian@gmail.com')
            ->update(['is_admin' => true]);
    }

    public function down(): void
    {
        // Intentionally left empty: demoting users automatically is unsafe.
    }
};
