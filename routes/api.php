<?php

use App\Http\Controllers\OrderController;
use App\Http\Controllers\ShippingController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Shipping API routes
Route::prefix('shipping')->group(function () {
    Route::get('/provinces', [ShippingController::class, 'provinces']);
    Route::get('/cities', [ShippingController::class, 'cities']);
    Route::get('/districts', [ShippingController::class, 'districts']);
    Route::get('/villages', [ShippingController::class, 'villages']);
    Route::get('/towns', [ShippingController::class, 'villages']); // Alias for villages
    Route::get('/villages', [ShippingController::class, 'villages']);
    Route::post('/cost', [ShippingController::class, 'calculateCost']);
    
    // Utility route untuk mencari ID Kecamatan (hapus nanti jika tidak perlu)
    Route::get('/search-district', function(Request $request) {
        $query = $request->query('q');
        if (!$query) return response()->json(['error' => 'Parameter q (query) is required. Example: ?q=tebet']);
        
        $districts = \Laravolt\Indonesia\Models\District::where('name', 'like', "%{$query}%")
            ->with(['city', 'city.province'])
            ->limit(20)
            ->get()
            ->map(function($d) {
                return [
                    'id' => $d->id,
                    'kecamatan' => $d->name,
                    'kota_kab' => $d->city->name,
                    'provinsi' => $d->city->province->name,
                    'copy_to_env' => "RAJAONGKIR_ORIGIN_ID={$d->id}"
                ];
            });
            
        return response()->json($districts);
    });
    
    // Utility route untuk mencari ID Kelurahan (hapus nanti jika tidak perlu)
    Route::get('/search-village', function(Request $request) {
        $query = $request->query('q');
        if (!$query) return response()->json(['error' => 'Parameter q (query) is required. Example: ?q=menteng']);
        
        $villages = \Laravolt\Indonesia\Models\Village::where('name', 'like', "%{$query}%")
            ->with(['district', 'district.city', 'district.city.province'])
            ->limit(20)
            ->get()
            ->map(function($v) {
                return [
                    'id' => $v->id,
                    'kelurahan' => $v->name,
                    'kecamatan' => $v->district->name,
                    'kota_kab' => $v->district->city->name,
                    'provinsi' => $v->district->city->province->name,
                    'copy_to_env' => "RAJAONGKIR_ORIGIN_ID={$v->id}"
                ];
            });
            
        return response()->json($villages);
    });
});

// Order API routes
Route::post('/orders', [OrderController::class, 'store']);
Route::post('/midtrans/notification', [OrderController::class, 'notification']);
