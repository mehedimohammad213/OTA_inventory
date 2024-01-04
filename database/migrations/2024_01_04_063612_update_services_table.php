<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up()
    {
        Schema::table('services', function (Blueprint $table) {
            // Add the 'reviewedBy' column as a foreign key
            $table->foreignId('reviewedBy')->nullable()->constrained('users')->onDelete('restrict');
        });
    }

    /**
     * Reverse the migrations.
     *
     * @return void
     */
    public function down()
    {
        Schema::table('services', function (Blueprint $table) {
            // Drop the 'reviewedBy' column
            $table->dropForeign(['reviewedBy']);
            $table->dropColumn('reviewedBy');
        });
    }
};
