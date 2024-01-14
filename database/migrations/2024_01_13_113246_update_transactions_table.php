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
        Schema::table('transactions', function (Blueprint $table) {
            // $table->foreignId('client')->constrained('clients')->onDelete('restrict')->after('service')->nullable();
            // $table->foreignId('vendor')->constrained('vendors')->onDelete('restrict')->after('service')->nullable();
            $table->dropColumn('client');
            $table->dropColumn('vendor');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
