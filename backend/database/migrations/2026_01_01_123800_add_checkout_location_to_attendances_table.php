<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
  public function up(): void
  {
    Schema::table('attendances', function (Blueprint $table) {
      $table->decimal('lat_out', 10, 8)->nullable()->after('long_in');
      $table->decimal('long_out', 11, 8)->nullable()->after('lat_out');
    });
  }

  public function down(): void
  {
    Schema::table('attendances', function (Blueprint $table) {
      $table->dropColumn(['lat_out', 'long_out']);
    });
  }
};
