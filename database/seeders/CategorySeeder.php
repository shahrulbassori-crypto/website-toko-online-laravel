<?php

namespace Database\Seeders;

use App\Models\Category;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class CategorySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $categories = [
            ['name' => 'Gamis', 'slug' => 'gamis'],
            ['name' => 'Koko', 'slug' => 'koko'],
            ['name' => 'Tunik', 'slug' => 'tunik'],
            ['name' => 'Hijab', 'slug' => 'hijab'],
        ];

        foreach ($categories as $category) {
            Category::create($category);
        }
    }
}
