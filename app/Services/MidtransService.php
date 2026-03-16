<?php

namespace App\Services;

use App\Models\Order;
use App\Models\OrderItem;
use App\Models\Product;
use App\Models\StockLog;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

class MidtransService
{
    protected string $serverKey;
    protected string $clientKey;
    protected bool $isProduction;
    protected string $apiUrl;

    public function __construct()
    {
        $this->serverKey = config('services.midtrans.server_key');
        $this->clientKey = config('services.midtrans.client_key');
        $this->isProduction = config('services.midtrans.is_production', false);
        
        $this->apiUrl = $this->isProduction 
            ? 'https://app.midtrans.com/snap/v1/transactions'
            : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
    }

    /**
     * Create transaction and get Snap token.
     */
    public function createTransaction(Order $order): ?string
    {
        try {
            $params = [
                'transaction_details' => [
                    'order_id' => $order->order_number,
                    'gross_amount' => (int) $order->total,
                ],
                'customer_details' => [
                    'first_name' => $order->customer_first_name,
                    'last_name' => $order->customer_last_name,
                    'email' => $order->customer_email,
                    'phone' => $order->customer_phone,
                ],
                'item_details' => $this->buildItemDetails($order),
            ];

            $response = Http::withBasicAuth($this->serverKey, '')
                ->post($this->apiUrl, $params);

            if ($response->successful()) {
                $snapToken = $response->json()['token'] ?? null;
                
                if ($snapToken) {
                    // Update order with snap token
                    $order->update([
                        'midtrans_snap_token' => $snapToken,
                        'midtrans_order_id' => $order->order_number,
                    ]);
                }

                return $snapToken;
            }

            Log::error('Midtrans API Error: ' . $response->body());
            return null;
        } catch (\Exception $e) {
            Log::error('Midtrans Exception: ' . $e->getMessage());
            return null;
        }
    }

    /**
     * Build item details for Midtrans.
     */
    protected function buildItemDetails(Order $order): array
    {
        $items = [];

        // Add order items
        foreach ($order->items as $item) {
            $items[] = [
                'id' => $item->product_id,
                'price' => (int) $item->unit_price,
                'quantity' => $item->quantity,
                'name' => $item->product_name . ' (' . $item->product_size . ')',
            ];
        }

        // Add shipping cost
        if ($order->shipping_cost > 0) {
            $items[] = [
                'id' => 'SHIPPING',
                'price' => (int) $order->shipping_cost,
                'quantity' => 1,
                'name' => 'Shipping Cost',
            ];
        }

        return $items;
    }

    /**
     * Handle Midtrans notification callback.
     */
    public function handleNotification(array $payload): void
    {
        try {
            $orderNumber = $payload['order_id'] ?? null;
            $transactionStatus = $payload['transaction_status'] ?? null;
            $fraudStatus = $payload['fraud_status'] ?? null;

            if (!$orderNumber) {
                Log::error('Midtrans notification missing order_id');
                return;
            }

            $order = Order::where('order_number', $orderNumber)->with('items')->first();

            if (!$order) {
                Log::error("Order not found: {$orderNumber}");
                return;
            }

            $newPaymentStatus = null;

            // Update payment status based on transaction status
            if ($transactionStatus == 'capture') {
                if ($fraudStatus == 'accept') {
                    $newPaymentStatus = 'paid';
                }
            } elseif ($transactionStatus == 'settlement') {
                $newPaymentStatus = 'paid';
            } elseif (in_array($transactionStatus, ['cancel', 'deny', 'expire'])) {
                $newPaymentStatus = 'failed';
            } elseif ($transactionStatus == 'pending') {
                $newPaymentStatus = 'pending';
            }

            if (!$newPaymentStatus || $newPaymentStatus === $order->payment_status) {
                return;
            }

            DB::transaction(function () use ($order, $newPaymentStatus) {
                $order->update(['payment_status' => $newPaymentStatus]);

                // Kurangi stok hanya ketika pembayaran menjadi 'paid'
                if ($newPaymentStatus === 'paid') {
                    foreach ($order->items as $item) {
                        $product = Product::find($item->product_id);
                        if (!$product) continue;

                        $newStock = max(0, $product->stock - $item->quantity);
                        $product->update(['stock' => $newStock]);

                        StockLog::create([
                            'product_id'  => $product->id,
                            'change'      => -$item->quantity,
                            'stock_after' => $newStock,
                            'reason'      => "Terjual via order #{$order->order_number}",
                            'created_by'  => null, // sistem
                        ]);
                    }
                }
            });

            Log::info("Order {$orderNumber} payment status updated to: {$newPaymentStatus}");
        } catch (\Exception $e) {
            Log::error('Midtrans Notification Exception: ' . $e->getMessage());
        }
    }
}
