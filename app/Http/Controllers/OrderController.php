<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Services\MidtransService;
use App\Services\RajaOngkirService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Inertia\Inertia;
use Inertia\Response;
use Illuminate\Http\JsonResponse;

class OrderController extends Controller
{
    protected MidtransService $midtrans;
    protected RajaOngkirService $rajaOngkir;

    public function __construct(MidtransService $midtrans, RajaOngkirService $rajaOngkir)
    {
        $this->midtrans = $midtrans;
        $this->rajaOngkir = $rajaOngkir;
    }

    /**
     * Display the checkout page.
     */
    public function checkout(): Response
    {
        $provinces = $this->rajaOngkir->getProvinces();

        return Inertia::render('Checkout', [
            'provinces' => $provinces,
        ]);
    }

    /**
     * Create a new order and get Midtrans Snap token.
     */
    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'items' => 'required|array|min:1',
            'items.*.id' => 'required|exists:products,id',
            'items.*.selectedSize' => 'required|string',
            'items.*.quantity' => 'required|integer|min:1',
            'customer_details.first_name' => 'required|string',
            'customer_details.last_name' => 'required|string',
            'customer_details.email' => 'required|email',
            'customer_details.phone' => 'required|string',
            'customer_details.billing_address.address' => 'required|string',
            'customer_details.billing_address.city' => 'required|string',
            'customer_details.billing_address.postal_code' => 'nullable|string',
            'shipping_cost' => 'required|numeric',
        ]);

        try {
            DB::beginTransaction();

            // === SECURITY: Ambil harga dari DB, ABAIKAN harga dari request ===
            $subtotal = 0;
            $itemsWithPrice = [];

            foreach ($validated['items'] as $item) {
                $product = Product::findOrFail($item['id']);
                $unitPrice = (float) $product->price;
                $qty = $item['quantity'];
                $subtotal += $unitPrice * $qty;

                $itemsWithPrice[] = [
                    'product' => $product,
                    'selectedSize' => $item['selectedSize'],
                    'quantity' => $qty,
                    'unit_price' => $unitPrice,
                    'total_price' => $unitPrice * $qty,
                ];
            }

            $shippingCost = (float) $validated['shipping_cost'];
            $total = $subtotal + $shippingCost;

            // Create order
            $order = Order::create([
                'user_id' => auth()->id(),
                'order_number' => Order::generateOrderNumber(),
                'customer_first_name' => $validated['customer_details']['first_name'],
                'customer_last_name' => $validated['customer_details']['last_name'],
                'customer_email' => $validated['customer_details']['email'],
                'customer_phone' => $validated['customer_details']['phone'],
                'shipping_address' => $validated['customer_details']['billing_address']['address'],
                'shipping_city' => $validated['customer_details']['billing_address']['city'],
                'shipping_postal_code' => $validated['customer_details']['billing_address']['postal_code'] ?? '',
                'shipping_cost' => $shippingCost,
                'subtotal' => $subtotal,
                'total' => $total,
                'payment_status' => 'pending',
                'order_status' => 'processing',
            ]);

            // Create order items using DB prices
            foreach ($itemsWithPrice as $item) {
                OrderItem::create([
                    'order_id' => $order->id,
                    'product_id' => $item['product']->id,
                    'product_name' => $item['product']->name,
                    'product_size' => $item['selectedSize'],
                    'quantity' => $item['quantity'],
                    'unit_price' => $item['unit_price'],
                    'total_price' => $item['total_price'],
                ]);
            }

            // Get Midtrans Snap token
            $snapToken = $this->midtrans->createTransaction($order);

            if (!$snapToken) {
                DB::rollBack();
                return response()->json([
                    'error' => 'Failed to create payment transaction',
                ], 500);
            }

            DB::commit();

            return response()->json([
                'snap_token' => $snapToken,
                'order_id' => $order->order_number,
            ]);

        } catch (\Exception $e) {
            DB::rollBack();
            Log::error('Order creation failed: ' . $e->getMessage());

            return response()->json([
                'error' => 'Failed to create order',
            ], 500);
        }
    }

    /**
     * Display order result page.
     */
    public function result(Request $request): Response
    {
        return Inertia::render('CheckoutResult', [
            'order_id' => $request->query('order_id'),
            'status_code' => $request->query('status_code'),
        ]);
    }

    /**
     * Handle Midtrans payment notification.
     */
    public function notification(Request $request): JsonResponse
    {
        $this->midtrans->handleNotification($request->all());
        
        return response()->json(['status' => 'success']);
    }
}
