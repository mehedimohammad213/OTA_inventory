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
            // $table->string('type')->after('id');
            // $table->decimal('debitAmount')->after('type');
            // $table->decimal('creditAmount')->after('debitAmount');
            // $table->string('status')->after('creditAmount');
            // $table->foreignId('service')->constrained('services')->onDelete('restrict')->after('status');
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
