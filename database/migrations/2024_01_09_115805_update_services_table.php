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
            // Remove columns
            // $table->dropColumn('clientSale');
            // $table->dropColumn('vendorPay');
            // $table->dropColumn('details');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        // Reverse the changes in the "down" method if necessary
        Schema::table('services', function (Blueprint $table) {
            // Reverse the removal of columns
            // $table->float('clientSale');
            // $table->float('vendorPay');
            // $table->float('details');
        });
    }
};
