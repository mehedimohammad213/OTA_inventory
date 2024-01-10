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
            $table->decimal('dueAmount')->default(0);
            $table->string('passportNo')->nullable();
            $table->timestamp('passportExpiryDate')->nullable();
            $table->string('passportType')->nullable();
            $table->string('customerName')->nullable();
            $table->string('visaCountry')->nullable();
            $table->decimal('cost')->default(0);
            $table->decimal('profit')->default(0);
            $table->string('remarks')->nullable();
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
