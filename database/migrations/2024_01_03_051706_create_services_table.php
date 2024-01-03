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
        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('service');
            $table->foreignId('client')->constrained('clients')->onDelete('restrict');
            $table->timestamp('issueDate');
            $table->json('details');
            $table->string('note')->nullable();
            $table->float('totalClientPay');
            $table->float('totalProfit');
            $table->float('previousDue');
            $table->float('paidAmount');
            $table->string('paymentMethod');
            $table->string('present');
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('services');
    }
};
