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
            $table->foreignId('service')->constrained('services')->onDelete('restrict')->after('updated_at')->nullable();
            $table->foreignId('account')->constrained('accounts')->onDelete('restrict')->after('vendor')->nullable();
            $table->timestamp('issueDate')->after('type')->nullable();
            $table->string('transactionDetails')->after('status')->nullable();
            $table->string('note')->after('status')->nullable();
            $table->string('mode')->after('status')->nullable();
            $table->string('subType')->after('type')->nullable();
            $table->json('refNo')->after('status')->nullable();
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
