<?php

namespace Database\Seeders;

use App\Models\Product;
use App\Models\Category;
use Illuminate\Database\Seeder;

class ProductSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $products = [
            [
                'category_id' => Category::where('slug', 'gamis')->first()->id,
                'name' => 'Gamis Aisyah Premium',
                'slug' => 'gamis-aisyah-premium',
                'price' => 350000,
                'description' => 'Gamis berbahan katun toyobo premium yang adem dan tidak menerawang. Cocok untuk sehari-hari.',
                'image' => 'https://images.unsplash.com/photo-1621184455862-c163dfb30e0f?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['S', 'M', 'L', 'XL'],
                'stock' => 50,
                'is_active' => true,
            ],
            [
                'category_id' => Category::where('slug', 'koko')->first()->id,
                'name' => 'Koko Modern Al-Fatih',
                'slug' => 'koko-modern-al-fatih',
                'price' => 275000,
                'description' => 'Baju koko dengan desain modern minimalis. Bahan linen berkualitas tinggi.',
                'image' => 'https://images.unsplash.com/photo-1603252109360-909baaf261c7?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['M', 'L', 'XL'],
                'stock' => 30,
                'is_active' => true,
            ],
            [
                'category_id' => Category::where('slug', 'tunik')->first()->id,
                'name' => 'Tunik Rayon Viscose',
                'slug' => 'tunik-rayon-viscose',
                'price' => 185000,
                'description' => 'Tunik flowy dengan motif floral earth tone. Nyaman dipakai seharian.',
                'image' => 'https://images.unsplash.com/photo-1591369822096-ffd140ec948f?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['All Size'],
                'stock' => 40,
                'is_active' => true,
            ],
            [
                'category_id' => Category::where('slug', 'hijab')->first()->id,
                'name' => 'Hijab Pashmina Ceruty',
                'slug' => 'hijab-pashmina-ceruty',
                'price' => 75000,
                'description' => 'Pashmina baby doll ceruty dengan finishing jahit tepi rapi.',
                'image' => 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['180x75cm'],
                'stock' => 100,
                'is_active' => true,
            ],
            [
                'category_id' => Category::where('slug', 'gamis')->first()->id,
                'name' => 'Gamis Syari Mewah',
                'slug' => 'gamis-syari-mewah',
                'price' => 425000,
                'description' => 'Gamis syari dengan detail bordir elegan. Cocok untuk acara formal.',
                'image' => 'https://images.unsplash.com/photo-1583496661160-fb5886a0aaaa?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['S', 'M', 'L', 'XL', 'XXL'],
                'stock' => 25,
                'is_active' => true,
            ],
            [
                'category_id' => Category::where('slug', 'koko')->first()->id,
                'name' => 'Koko Batik Premium',
                'slug' => 'koko-batik-premium',
                'price' => 320000,
                'description' => 'Koko batik kombinasi modern dengan motif tradisional.',
                'image' => 'https://images.unsplash.com/photo-1617127365659-c47fa864d8bc?auto=format&fit=crop&q=80&w=800',
                'sizes' => ['M', 'L', 'XL', 'XXL'],
                'stock' => 20,
                'is_active' => true,
            ],
        ];

        foreach ($products as $product) {
            Product::create($product);
        }
    }
}
