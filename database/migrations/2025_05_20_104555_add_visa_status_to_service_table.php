<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('services', function (Blueprint $table) {
                        $table->enum('visa_status', ['PENDING', 'SUBMITTED', 'APPROVED', 'REJECTED'])
                  ->default('PENDING')
                  ->after('status'); // replace with an actual column name if needed
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
                        $table->dropColumn('visa_status');
        });
    }
};
