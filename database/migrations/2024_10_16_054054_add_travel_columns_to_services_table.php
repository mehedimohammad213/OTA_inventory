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
            // Adding new columns
            $table->date('travel_date')->nullable();     // Travel Date
            $table->string('sector')->nullable();        // Sector
            $table->string('ticket_no')->nullable();     // Ticket No
            $table->string('pnr')->nullable();           // PNR
            $table->string('airlines')->nullable();      // Airlines
            $table->string('cabin')->nullable();         // Cabin
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('services', function (Blueprint $table) {
            // Dropping the newly added columns
            $table->dropColumn('travel_date');
            $table->dropColumn('sector');
            $table->dropColumn('ticket_no');
            $table->dropColumn('pnr');
            $table->dropColumn('airlines');
            $table->dropColumn('cabin');
        });
    }
};
