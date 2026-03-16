<?php

namespace App\Http\Controllers;

use App\Models\Product;
use App\Models\Category;
use App\Models\Banner;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    /**
     * Display the landing page with featured products.
     */
    public function landing(): Response
    {
        $featuredProducts = Product::with('category')
            ->active()
            ->latest()
            ->take(4)
            ->get()
            ->map(function ($product) {
                return [
                    'id' => $product->id,
                    'name' => $product->name,
                    'slug' => $product->slug,
                    'price' => $product->price,
                    'category' => $product->category?->name,
                    'image' => $product->image,
                    'description' => $product->description,
                    'sizes' => $product->sizes,
                ];
            });

        $banners = Banner::where('is_active', true)
            ->orderBy('sort_order')
            ->get(['id', 'title', 'image', 'link_url']);

        return Inertia::render('Landing', [
            'featuredProducts' => $featuredProducts,
            'banners'          => $banners,
        ]);
    }


    /**
     * Display the product catalog with filters.
     */
    public function catalog(Request $request): Response
    {
        $query = Product::with('category')->active();

        // Filter by category if provided
        if ($request->has('category') && $request->category !== 'All') {
            $query->whereHas('category', function ($q) use ($request) {
                $q->where('slug', $request->category);
            });
        }

        $products = $query->latest()->get()->map(function ($product) {
            return [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->price,
                'category' => $product->category->name,
                'image' => $product->image,
                'description' => $product->description,
                'sizes' => $product->sizes,
            ];
        });

        $categories = Category::all()->map(function ($category) {
            return [
                'id' => $category->id,
                'name' => $category->name,
                'slug' => $category->slug,
            ];
        });

        return Inertia::render('Catalog', [
            'products' => $products,
            'categories' => $categories,
        ]);
    }

    /**
     * Display a single product.
     */
    public function show(Product $product): Response
    {
        $product->load('category');

        return Inertia::render('ProductDetail', [
            'product' => [
                'id' => $product->id,
                'name' => $product->name,
                'slug' => $product->slug,
                'price' => $product->price,
                'category' => $product->category->name,
                'image' => $product->image,
                'description' => $product->description,
                'sizes' => $product->sizes,
            ],
        ]);
    }
}
