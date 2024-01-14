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
            // Set default value of 'null' for the 'client' column
            $table->unsignedBigInteger('vendor')->nullable()->default(null)->change();
            $table->unsignedBigInteger('service')->nullable()->default(null)->change();
            $table->unsignedBigInteger('account')->nullable()->default(null)->change();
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
