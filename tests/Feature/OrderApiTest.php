<?php

it('validates that checkout items are required', function () {
    $response = $this->postJson('/api/orders', [
        'items' => [],
        'customer_details' => [
            'first_name' => 'Budi',
            'last_name' => 'Santoso',
            'email' => 'budi@example.com',
            'phone' => '08123456789',
            'billing_address' => [
                'address' => 'Jl. Melati No. 10',
                'city' => 'Jakarta',
                'postal_code' => '12345',
            ],
        ],
        'shipping_cost' => 20000,
    ]);

    $response
        ->assertUnprocessable()
        ->assertJsonValidationErrors(['items']);
});
