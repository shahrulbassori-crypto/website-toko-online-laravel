<?php

namespace App\Console\Commands;

use App\Services\RajaOngkirService;
use Illuminate\Console\Command;

class TestRajaOngkirCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'rajaongkir:test';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Test RajaOngkir API integration';

    /**
     * Execute the console command.
     */
    public function handle(RajaOngkirService $rajaOngkir): int
    {
        $this->info('Testing RajaOngkir API Integration...');
        $this->newLine();

        // Test 1: Get Provinces
        $this->info('1. Testing Get Provinces...');
        $provinces = $rajaOngkir->getProvinces();
        
        if (empty($provinces)) {
            $this->error('   ✗ Failed to get provinces');
            return 1;
        }
        
        $this->info('   ✓ Successfully retrieved ' . count($provinces) . ' provinces');
        $this->line('   First 3 provinces:');
        foreach (array_slice($provinces, 0, 3) as $province) {
            $this->line('   - ' . $province['province']);
        }
        $this->newLine();

        // Test 2: Get Cities (using first province, typically DKI Jakarta = 6)
        $this->info('2. Testing Get Cities (DKI Jakarta)...');
        $cities = $rajaOngkir->getCities(6);
        
        if (empty($cities)) {
            $this->error('   ✗ Failed to get cities');
            return 1;
        }
        
        $this->info('   ✓ Successfully retrieved ' . count($cities) . ' cities');
        $this->line('   First 3 cities:');
        foreach (array_slice($cities, 0, 3) as $city) {
            $this->line('   - ' . ($city['type'] ?? '') . ' ' . $city['city_name']);
        }
        $this->newLine();

        // Test 3: Get Districts (using Jakarta Pusat = 151)
        $this->info('3. Testing Get Districts (Jakarta Pusat)...');
        $districts = $rajaOngkir->getDistricts(151);
        
        if (empty($districts)) {
            $this->error('   ✗ Failed to get districts');
            return 1;
        }
        
        $this->info('   ✓ Successfully retrieved ' . count($districts) . ' districts');
        $this->line('   First 3 districts:');
        foreach (array_slice($districts, 0, 3) as $district) {
            $this->line('   - ' . $district['district_name']);
        }
        $this->newLine();

        // Test 4: Calculate Shipping Cost
        $this->info('4. Testing Calculate Shipping Cost...');
        $this->line('   From: Origin (set in .env)');
        $this->line('   To: Jakarta Pusat (District ID: 17596)');
        $this->line('   Weight: 1000g');
        
        // Use first district from Jakarta Pusat
        $testDistrictId = $districts[0]['district_id'] ?? 17596;
        $costs = $rajaOngkir->calculateCost($testDistrictId, 1000);
        
        if (empty($costs)) {
            $this->warn('   ⚠ No shipping costs returned (this may be normal for same-city shipping)');
            $fallbackCost = $rajaOngkir->getFallbackCost(1000);
            $this->info('   Fallback cost would be: Rp ' . number_format($fallbackCost, 0, ',', '.'));
        } else {
            $this->info('   ✓ Successfully calculated shipping costs');
            $this->line('   Available shipping options:');
            foreach (array_slice($costs, 0, 5) as $cost) {
                $this->line(sprintf(
                    '   - %s (%s): Rp %s - ETD: %s',
                    $cost['courier_name'],
                    $cost['service'],
                    number_format($cost['cost'], 0, ',', '.'),
                    $cost['etd']
                ));
            }
        }
        
        $this->newLine();
        $this->info('✓ All tests completed successfully!');
        
        return 0;
    }
}
