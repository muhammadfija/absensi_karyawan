<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
  public function up(): void
  {
    Schema::create('attendances', function (Blueprint $table) {
      $table->id();
      $table->foreignId('user_id')->constrained()->onDelete('cascade');
      $table->date('date');
      $table->time('time_in')->nullable();
      $table->time('time_out')->nullable();
      $table->string('status')->default('absent'); // present, late, absent, permit
      $table->decimal('lat_in', 10, 8)->nullable();
      $table->decimal('long_in', 11, 8)->nullable();
      $table->timestamps();
    });
  }

  public function down(): void
  {
    Schema::dropIfExists('attendances');
  }
};
