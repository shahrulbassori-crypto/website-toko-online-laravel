<?php

namespace App\Http\Controllers;

use App\Services\RajaOngkirService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Log;

class ShippingController extends Controller
{
    protected RajaOngkirService $rajaOngkir;

    public function __construct(RajaOngkirService $rajaOngkir)
    {
        $this->rajaOngkir = $rajaOngkir;
    }

    /**
     * Get all provinces.
     */
    public function provinces(): JsonResponse
    {
        try {
            $provinces = $this->rajaOngkir->getProvinces();
            
            return response()->json([
                'success' => true,
                'data' => $provinces,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to get provinces: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get provinces',
            ], 500);
        }
    }

    /**
     * Get cities by province ID.
     */
    public function cities(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'province_id' => 'required|integer',
        ]);

        try {
            $cities = $this->rajaOngkir->getCities($validated['province_id']);
            
            return response()->json([
                'success' => true,
                'data' => $cities,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to get cities: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get cities',
            ], 500);
        }
    }

    /**
     * Get districts by city ID.
     */
    public function districts(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'city_id' => 'required|integer',
        ]);

        try {
            $districts = $this->rajaOngkir->getDistricts($validated['city_id']);
            
            return response()->json([
                'success' => true,
                'data' => $districts,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to get districts: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get districts',
            ], 500);
        }
    }

    /**
     * Get villages by district ID.
     */
    public function villages(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'district_id' => 'required|integer',
        ]);

        try {
            $villages = $this->rajaOngkir->getVillages($validated['district_id']);
            
            return response()->json([
                'success' => true,
                'data' => $villages,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to get villages: ' . $e->getMessage());
            
            return response()->json([
                'success' => false,
                'message' => 'Failed to get villages',
            ], 500);
        }
    }

    /**
     * Calculate shipping cost.
     */
    public function calculateCost(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'destination' => 'required|integer',  // Accept city_id
            'weight' => 'required|integer|min:1',
            'courier' => 'nullable|string|in:jne,pos,tiki,all',
        ]);

        try {
            $courier = $validated['courier'] === 'all' ? null : $validated['courier'] ?? null;
            $costs = $this->rajaOngkir->calculateCost(
                $validated['destination'],  // Pass city_id
                $validated['weight'],
                $courier
            );

            // If API failed, provide fallback cost
            if (empty($costs)) {
                $fallbackCost = $this->rajaOngkir->getFallbackCost($validated['weight']);
                
                return response()->json([
                    'success' => true,
                    'data' => [[
                        'courier_code' => 'regular',
                        'courier_name' => 'Regular Shipping',
                        'service' => 'STANDARD',
                        'description' => 'Standard delivery',
                        'cost' => $fallbackCost,
                        'etd' => '3-7 days',
                    ]],
                    'fallback' => true,
                ]);
            }

            return response()->json([
                'success' => true,
                'data' => $costs,
                'fallback' => false,
            ]);
        } catch (\Exception $e) {
            Log::error('Failed to calculate shipping cost: ' . $e->getMessage());
            
            // Return fallback cost on error
            $fallbackCost = $this->rajaOngkir->getFallbackCost($validated['weight'] ?? 1000);
            
            return response()->json([
                'success' => true,
                'data' => [[
                    'courier_code' => 'regular',
                    'courier_name' => 'Regular Shipping',
                    'service' => 'STANDARD',
                    'description' => 'Standard delivery',
                    'cost' => $fallbackCost,
                    'etd' => '3-7 days',
                ]],
                'fallback' => true,
            ]);
        }
    }
}
