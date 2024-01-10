<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('services', function (Blueprint $table) {
            // Remove columns
            $table->dropForeign(['vendor']);
            $table->dropColumn('vendor');
            // $table->dropColumn('visaType');

            // $table->dropColumn('clientSale');
            // $table->dropColumn('vendorPay');
            // $table->dropColumn('details');

            // // Add new columns
            // $table->foreignId('vendor')->constrained('vendors')->onDelete('restrict');
            // $table->string('visaType');
        });
    }

    public function down()
    {
        // Reverse the changes in the "down" method if necessary
        Schema::table('services', function (Blueprint $table) {
            // Reverse the removal of columns
            // $table->float('clientSale');
            // $table->float('vendorPay');
            // $table->float('details');

            // // Reverse the addition of new columns
            // $table->dropForeign(['vendor']);
            // $table->dropColumn('vendor');
            // $table->dropColumn('visaType');
        });
    }
};
