<?php

use App\Models\Category;
use App\Models\Product;
use Inertia\Testing\AssertableInertia as Assert;

it('renders the product detail page for an active product', function () {
    $category = Category::query()->create([
        'name' => 'Koko',
        'slug' => 'koko',
    ]);

    $product = Product::query()->create([
        'category_id' => $category->id,
        'name' => 'Koko Modern Al Fatih',
        'slug' => 'koko-modern-al-fatih',
        'price' => 299000,
        'description' => 'Koko modern premium.',
        'image' => '/images/products/koko-modern-al-fatih.jpg',
        'sizes' => ['S', 'M', 'L'],
        'stock' => 15,
        'is_active' => true,
    ]);

    $this->get(route('product.show', $product))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page
            ->component('ProductDetail')
            ->where('product.slug', $product->slug)
            ->where('product.name', $product->name)
            ->where('product.category', $category->name)
            ->where('product.sizes', ['S', 'M', 'L'])
        );
});

it('renders the checkout page', function () {
    $this->get(route('checkout'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Checkout'));
});

it('renders the cart page', function () {
    $this->get(route('cart'))
        ->assertOk()
        ->assertInertia(fn (Assert $page) => $page->component('Cart'));
});
