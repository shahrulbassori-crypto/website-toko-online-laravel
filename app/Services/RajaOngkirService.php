<?php

namespace App\Services;

use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Cache;
use Laravolt\Indonesia\Models\Province;
use Laravolt\Indonesia\Models\City;
use Laravolt\Indonesia\Models\District;
use Laravolt\Indonesia\Models\Village;

class RajaOngkirService
{
    protected string $apiKey;
    protected string $baseUrl;
    protected int $originId;

    public function __construct()
    {
        $this->apiKey = config('services.rajaongkir.api_key');
        $this->baseUrl = config('services.rajaongkir.base_url');
        $this->originId = config('services.rajaongkir.origin_id');
    }

    /**
     * Get all provinces from RajaOngkir API.
     * Results are cached for 24 hours.
     */
    public function getProvinces(): array
    {
        try {
            return Cache::remember('rajaongkir.provinces', 86400, function () {
                // Gunakan withoutVerifying() untuk menghindari masalah SSL di Localhost
                $response = Http::withoutVerifying()
                    ->withHeaders([
                        'key' => $this->apiKey,
                    ])->get($this->baseUrl . 'destination/province');

                // Ambil body response sebagai array
                $body = $response->json();
                $data = [];

                // PERBAIKAN: Cek key 'data' (Style Komerce), bukan 'rajaongkir.results'
                if ($response->successful() && isset($body['data'])) {
                    $data = $body['data'];
                    // Normalize Komerce API structure to RajaOngkir format for frontend compatibility
                    return array_map(function ($item) {
                        return [
                            'province_id' => $item['id'] ?? null,
                            'province' => $item['name'] ?? '',
                        ];
                    }, $data);
                }
                
                // Fallback: Cek style RajaOngkir Asli (jaga-jaga jika ganti provider)
                if ($response->successful() && isset($body['rajaongkir']['results'])) {
                    return $body['rajaongkir']['results'];
                }

                Log::error('RajaOngkir getProvinces failed', [
                    'status' => $response->status(),
                    'body' => $response->body(),
                ]);

                return [];
            });
        } catch (\Exception $e) {
            Log::error('RajaOngkir getProvinces exception: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Get cities by province ID from RajaOngkir API.
     * Results are cached for 24 hours.
     */
    public function getCities(int $provinceId): array
    {
        try {
            return Cache::remember("rajaongkir.cities.{$provinceId}", 86400, function () use ($provinceId) {
                // Step 1: Get province name from Komerce API
                $provinces = $this->getProvinces();
                $komerceProvince = collect($provinces)->firstWhere('province_id', $provinceId);
                
                if (!$komerceProvince) {
                    Log::warning('Province not found in Komerce API', ['province_id' => $provinceId]);
                    return [];
                }
                
                $provinceName = $komerceProvince['province'];
                
                // Step 2: Normalize province name and find in Laravolt
                $normalizedName = $this->normalizeProvinceName($provinceName);
                $laravoltProvince = Province::where('name', 'LIKE', "%{$normalizedName}%")->first();
                
                if (!$laravoltProvince) {
                    Log::warning('Province not found in Laravolt', [
                        'komerce_name' => $provinceName,
                        'normalized' => $normalizedName,
                    ]);
                    return [];
                }
                
                // Step 3: Get cities using Laravolt province code
                $cities = City::where('province_code', $laravoltProvince->code)
                    ->orderBy('name')
                    ->get();
                
                // Transform to RajaOngkir-compatible format
                return $cities->map(function ($city) use ($provinceId) {
                    return [
                        'city_id' => $city->id,
                        'city_name' => $city->name,
                        'type' => 'Kota',
                        'province_id' => $provinceId,
                    ];
                })->toArray();
            });
        } catch (\Exception $e) {
            Log::error('RajaOngkir getCities exception: ' . $e->getMessage());
            return [];
        }
    }
    
    /**
     * Normalize province name for matching between Komerce and Laravolt.
     */
    private function normalizeProvinceName(string $name): string
    {
        // Remove common suffixes and normalize
        $name = strtoupper($name);
        $name = str_replace(['(', ')'], '', $name);
        
        // Map known aliases
        $aliases = [
            'NANGGROE ACEH DARUSSALAM' => 'ACEH',
            'NAD' => 'ACEH',
            'DKI JAKARTA' => 'JAKARTA',
            'NUSA TENGGARA BARAT' => 'NUSA TENGGARA BARAT',
            'NTB' => 'NUSA TENGGARA BARAT',
            'NUSA TENGGARA TIMUR' => 'NUSA TENGGARA TIMUR',
            'NTT' => 'NUSA TENGGARA TIMUR',
            'DAERAH ISTIMEWA YOGYAKARTA' => 'YOGYAKARTA',
            'DIY' => 'YOGYAKARTA',
        ];
        
        foreach ($aliases as $alias => $normalized) {
            if (str_contains($name, $alias)) {
                return $normalized;
            }
        }
        
        // Extract main name (before parentheses or extra info)
        if (preg_match('/^([^(]+)/', $name, $matches)) {
            $name = trim($matches[1]);
        }
        
        return $name;
    }

    /**
     * Get districts by city ID from RajaOngkir API.
     * Results are cached for 24 hours.
     */
    public function getDistricts(int $cityId): array
    {
        try {
            return Cache::remember("rajaongkir.districts.{$cityId}", 86400, function () use ($cityId) {
                // Map city ID to Laravolt city
                $city = City::find($cityId);
                
                if (!$city) {
                    Log::warning('City not found in Laravolt', ['city_id' => $cityId]);
                    return [];
                }
                
                // Using Laravolt\Indonesia package for districts data (using city_code)
                $districts = District::where('city_code', $city->code)
                    ->orderBy('name')
                    ->get();
                
                // Transform to RajaOngkir-compatible format
                return $districts->map(function ($district) use ($cityId) {
                    return [
                        'district_id' => $district->id,
                        'district_name' => $district->name,
                        'city_id' => $cityId,
                    ];
                })->toArray();
            });
        } catch (\Exception $e) {
            Log::error('RajaOngkir getDistricts exception: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Get villages by district ID.
     * Results are cached for 24 hours.
     */
    public function getVillages(int $districtId): array
    {
        try {
            return Cache::remember("rajaongkir.villages.{$districtId}", 86400, function () use ($districtId) {
                // Map district ID to Laravolt district
                $district = District::find($districtId);
                
                if (!$district) {
                    Log::warning('District not found in Laravolt', ['district_id' => $districtId]);
                    return [];
                }
                
                // Get villages using district_code
                $villages = Village::where('district_code', $district->code)
                    ->orderBy('name')
                    ->get();
                
                // Transform to RajaOngkir-compatible format
                return $villages->map(function ($village) use ($districtId) {
                    return [
                        'village_id' => $village->id,
                        'village_name' => $village->name,
                        'district_id' => $districtId,
                    ];
                })->toArray();
            });
        } catch (\Exception $e) {
            Log::error('RajaOngkir getVillages exception: ' . $e->getMessage());
            return [];
        }
    }

    /**
     * Calculate shipping cost from origin to destination.
     * 
     * @param int $destinationId Destination ID (can be city_id or district_id)
     * @param int $weight Weight in grams
     * @param string|null $courier Specific courier code (jne, pos, tiki, etc) or null for all
     * @return array Array of shipping cost results
     */
    public function calculateCost(int $destinationId, int $weight, ?string $courier = null): array
    {
        try {
            // Default couriers if none specified
            $couriers = $courier ? [$courier] : ['jne', 'pos', 'tiki'];
            $allResults = [];

            foreach ($couriers as $courierCode) {
                $response = Http::withHeaders([
                    'key' => $this->apiKey,
                    'content-type' => 'application/x-www-form-urlencoded',
                ])->asForm()->post($this->baseUrl . 'calculate/domestic-cost', [
                    // Using 'subdistrict' for both origin and destination for village-level accuracy
                    // Note: Komerce API supports subdistrict type which maps to village/kelurahan
                    // If this fails, fallback to 'district' type in config
                    'origin_type' => 'subdistrict',
                    'origin' => $this->originId,
                    'destination_type' => 'subdistrict',  // Village-level precision for accurate shipping cost
                    'destination' => $destinationId,
                    'weight' => $weight,
                    'courier' => $courierCode,
                ]);

                // Parse Komerce API response structure
                $body = $response->json();
                if ($response->successful() && isset($body['data']) && is_array($body['data'])) {
                    foreach ($body['data'] as $result) {
                        $allResults[] = [
                            'courier_code' => $result['code'] ?? $courierCode,
                            'courier_name' => $result['name'] ?? ucfirst($courierCode),
                            'service' => $result['service'] ?? '',
                            'description' => $result['description'] ?? '',
                            'cost' => $result['cost'] ?? 0,
                            'etd' => $result['etd'] ?? '-',
                        ];
                    }
                } else {
                    Log::warning('RajaOngkir calculateCost failed for courier: ' . $courierCode, [
                        'status' => $response->status(),
                        'body' => $response->body(),
                    ]);
                }
            }

            return $allResults;

        } catch (\Exception $e) {
            Log::error('RajaOngkir calculateCost exception: ' . $e->getMessage(), [
                'destination' => $destinationId,
                'weight' => $weight,
                'courier' => $courier,
            ]);
            
            return [];
        }
    }

    /**
     * Get fallback shipping cost if API fails.
     * Basic calculation: Rp 1000 per 100 grams.
     */
    public function getFallbackCost(int $weight): int
    {
        // Minimum cost Rp 10,000
        $baseCost = 10000;
        $perGramCost = ceil($weight / 100) * 1000;
        
        return max($baseCost, $perGramCost);
    }
}
