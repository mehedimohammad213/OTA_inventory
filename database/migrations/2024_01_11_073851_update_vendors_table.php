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
        Schema::table('vendors', function(Blueprint $table){
            $table->dropColumn('email');
            $table->dropColumn('phone');
            $table->dropColumn('officePhone');
            $table->dropColumn('city');
            $table->dropColumn('state');
            $table->dropColumn('postalCode');
            $table->dropColumn('closingBalance');
            $table->dropColumn('closingBalanceDate');

            $table->decimal('balance')->default(0)->after('name');
            $table->json('contactPerson')->nullable()->after('name');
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
