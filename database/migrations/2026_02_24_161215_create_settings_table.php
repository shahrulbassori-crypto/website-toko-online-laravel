<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->id();
            $table->string('key')->unique();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        // Seed default settings
        DB::table('settings')->insert([
            ['key' => 'store_name',        'value' => 'Avif Dev', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'store_whatsapp',    'value' => '6281234567890', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'store_address',     'value' => 'Jl. Contoh No. 1, Jakarta', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'store_instagram',   'value' => '', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'store_tiktok',      'value' => '', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'midtrans_client_key', 'value' => '', 'created_at' => now(), 'updated_at' => now()],
            ['key' => 'shipping_origin_city', 'value' => '', 'created_at' => now(), 'updated_at' => now()],
        ]);
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
