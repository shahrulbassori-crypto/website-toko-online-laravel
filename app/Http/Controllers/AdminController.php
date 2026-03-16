<?php

namespace App\Http\Controllers;

use App\Models\Banner;
use App\Models\Category;
use App\Models\Order;
use App\Models\OrderLog;
use App\Models\Product;
use App\Models\Setting;
use App\Models\StockLog;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Inertia\Inertia;
use Inertia\Response;
use Symfony\Component\HttpFoundation\StreamedResponse;

class AdminController extends Controller
{
    // ─────────────────────────────────────────────────
    // DASHBOARD
    // ─────────────────────────────────────────────────

    public function index(): Response
    {
        $totalRevenue = Order::where('payment_status', 'paid')->sum('total');
        $totalOrders  = Order::count();
        $totalUsers   = User::count();
        $conversionRate = $totalUsers > 0
            ? round(($totalOrders / $totalUsers) * 100, 1)
            : 0;

        // Monthly sales — SQL aggregation, bukan PHP loop
        $salesData = DB::table('orders')
            ->select(
                DB::raw('DATE_FORMAT(created_at, "%b") as name'),
                DB::raw('SUM(total) as sales')
            )
            ->where('payment_status', 'paid')
            ->where('created_at', '>=', now()->subMonths(6))
            ->groupBy(DB::raw('DATE_FORMAT(created_at, "%b")'))
            ->orderBy(DB::raw('MIN(created_at)'))
            ->get();

        $recentOrders = Order::latest()->take(5)->get()->map(fn($o) => [
            'order_number'  => $o->order_number,
            'customer_name' => $o->customer_first_name . ' ' . $o->customer_last_name,
            'email'         => $o->customer_email,
            'amount'        => $o->total,
            'status'        => $o->payment_status,
        ]);

        return Inertia::render('Admin', [
            'stats'        => compact('totalRevenue', 'totalOrders', 'totalUsers', 'conversionRate'),
            'salesData'    => $salesData,
            'recentOrders' => $recentOrders,
        ]);
    }

    // ─────────────────────────────────────────────────
    // ORDER MANAGEMENT
    // ─────────────────────────────────────────────────

    public function orders(Request $request): Response
    {
        $query = Order::with('items')
            ->when($request->search, fn($q, $s) =>
                $q->where('order_number', 'like', "%{$s}%")
                  ->orWhere('customer_first_name', 'like', "%{$s}%")
                  ->orWhere('customer_last_name', 'like', "%{$s}%")
                  ->orWhere('customer_email', 'like', "%{$s}%")
            )
            ->when($request->status, fn($q, $s) =>
                $q->where('order_status', $s)
            )
            ->when($request->payment, fn($q, $p) =>
                $q->where('payment_status', $p)
            )
            ->latest();

        $orders = $query->paginate(20)->through(fn($o) => [
            'id'              => $o->id,
            'order_number'    => $o->order_number,
            'customer_name'   => $o->customer_first_name . ' ' . $o->customer_last_name,
            'customer_email'  => $o->customer_email,
            'customer_phone'  => $o->customer_phone,
            'total'           => $o->total,
            'payment_status'  => $o->payment_status,
            'order_status'    => $o->order_status,
            'tracking_number' => $o->tracking_number,
            'notes'           => $o->notes,
            'shipped_at'      => $o->shipped_at,
            'created_at'      => $o->created_at->format('d M Y, H:i'),
            'items'           => $o->items->map(fn($i) => [
                'product_name' => $i->product_name,
                'product_size' => $i->product_size,
                'quantity'     => $i->quantity,
                'unit_price'   => $i->unit_price,
            ]),
            'logs'            => $o->logs()->with('creator')->get()->map(fn($l) => [
                'action'      => $l->action,
                'description' => $l->description,
                'by'          => $l->creator?->name ?? 'System',
                'at'          => $l->created_at->format('d M Y, H:i'),
            ]),
        ]);

        return Inertia::render('Admin/Orders', [
            'orders'  => $orders,
            'filters' => $request->only(['search', 'status', 'payment']),
        ]);
    }

    public function updateOrder(Request $request, Order $order): JsonResponse
    {
        $data = $request->validate([
            'order_status'    => 'sometimes|string',
            'tracking_number' => 'sometimes|nullable|string',
            'notes'           => 'sometimes|nullable|string',
        ]);

        $changes = [];

        if (isset($data['order_status']) && $data['order_status'] !== $order->order_status) {
            $changes[] = "Status diubah dari **{$order->order_status}** → **{$data['order_status']}**";
        }

        if (isset($data['tracking_number']) && $data['tracking_number'] !== $order->tracking_number) {
            if ($data['tracking_number']) {
                $data['shipped_at'] = now();
                $changes[] = "Nomor resi ditambahkan: **{$data['tracking_number']}**";
            }
        }

        $order->update($data);

        foreach ($changes as $desc) {
            OrderLog::create([
                'order_id'    => $order->id,
                'action'      => 'updated',
                'description' => $desc,
                'created_by'  => auth()->id(),
            ]);
        }

        return response()->json([
            'success' => true,
            'order'   => $order->fresh(),
            'wa_link' => $this->buildWaLink($order),
        ]);
    }

    public function bulkUpdateOrders(Request $request): JsonResponse
    {
        $request->validate([
            'ids'    => 'required|array',
            'ids.*'  => 'exists:orders,id',
            'status' => 'required|string',
        ]);

        $orders = Order::whereIn('id', $request->ids)->get();

        foreach ($orders as $order) {
            $old = $order->order_status;
            $order->update(['order_status' => $request->status]);
            OrderLog::create([
                'order_id'    => $order->id,
                'action'      => 'bulk_updated',
                'description' => "Status diubah massal: **{$old}** → **{$request->status}**",
                'created_by'  => auth()->id(),
            ]);
        }

        return response()->json(['success' => true, 'updated' => $orders->count()]);
    }

    // ─────────────────────────────────────────────────
    // PRODUCT / INVENTORY MANAGEMENT
    // ─────────────────────────────────────────────────

    public function products(Request $request): Response
    {
        $products = Product::with('category')
            ->when($request->search, fn($q, $s) =>
                $q->where('name', 'like', "%{$s}%")
            )
            ->when($request->category, fn($q, $c) =>
                $q->where('category_id', $c)
            )
            ->orderBy('stock')   // low stock pertama
            ->paginate(25);

        return Inertia::render('Admin/Products', [
            'products'   => $products,
            'categories' => Category::all(['id', 'name']),
            'filters'    => $request->only(['search', 'category']),
        ]);
    }

    public function storeProduct(Request $request): RedirectResponse
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
            'description' => 'nullable|string',
            'category_id' => 'nullable|exists:categories,id',
            'sizes'       => 'nullable|array',
            'sizes.*'     => 'string|max:20',
            'image'       => 'nullable|image|max:3072',
        ]);

        $imagePath = null;
        if ($request->hasFile('image')) {
            $imagePath = Storage::url($request->file('image')->store('products', 'public'));
        }

        $slug = \Illuminate\Support\Str::slug($data['name']);
        // ensure unique slug
        $slugBase = $slug;
        $i = 1;
        while (Product::where('slug', $slug)->exists()) {
            $slug = $slugBase . '-' . $i++;
        }

        $product = Product::create([
            'name'        => $data['name'],
            'slug'        => $slug,
            'price'       => $data['price'],
            'stock'       => $data['stock'],
            'description' => $data['description'] ?? '',
            'category_id' => $data['category_id'] ?? null,
            'sizes'       => $data['sizes'] ?? [],
            'image'       => $imagePath,
            'is_active'   => true,
        ]);

        // Log stok awal
        if ($data['stock'] > 0) {
            StockLog::create([
                'product_id'  => $product->id,
                'change'      => $data['stock'],
                'stock_after' => $data['stock'],
                'reason'      => 'Produk baru ditambahkan',
                'created_by'  => auth()->id(),
            ]);
        }

        return back()->with('success', 'Produk berhasil ditambahkan');
    }

    public function updateProduct(Request $request, Product $product): RedirectResponse
    {
        $data = $request->validate([
            'name'        => 'required|string|max:255',
            'price'       => 'required|numeric|min:0',
            'stock'       => 'required|integer|min:0',
            'description' => 'nullable|string',
            'category_id' => 'nullable|exists:categories,id',
            'sizes'       => 'nullable|array',
            'sizes.*'     => 'string|max:20',
            'image'       => 'nullable|image|max:3072',
        ]);

        $updateData = [
            'name'        => $data['name'],
            'price'       => $data['price'],
            'description' => $data['description'] ?? '',
            'category_id' => $data['category_id'] ?? null,
            'sizes'       => $data['sizes'] ?? [],
        ];

        // Update slug only if name changed
        if ($data['name'] !== $product->name) {
            $slug = \Illuminate\Support\Str::slug($data['name']);
            $slugBase = $slug;
            $i = 1;
            while (Product::where('slug', $slug)->where('id', '!=', $product->id)->exists()) {
                $slug = $slugBase . '-' . $i++;
            }
            $updateData['slug'] = $slug;
        }

        // Handle image upload
        if ($request->hasFile('image')) {
            // Delete old image
            if ($product->image) {
                $oldPath = str_replace('/storage/', '', $product->image);
                Storage::disk('public')->delete($oldPath);
            }
            $updateData['image'] = Storage::url($request->file('image')->store('products', 'public'));
        }

        // Log stock change if changed
        if ((int)$data['stock'] !== $product->stock) {
            $change = (int)$data['stock'] - $product->stock;
            StockLog::create([
                'product_id'  => $product->id,
                'change'      => $change,
                'stock_after' => $data['stock'],
                'reason'      => 'Update via admin panel',
                'created_by'  => auth()->id(),
            ]);
            $updateData['stock'] = $data['stock'];
        }

        $product->update($updateData);

        return back()->with('success', 'Produk berhasil diperbarui');
    }

    public function destroyProduct(Product $product): RedirectResponse
    {
        // Delete image from storage
        if ($product->image) {
            $path = str_replace('/storage/', '', $product->image);
            Storage::disk('public')->delete($path);
        }
        $product->delete();
        return back()->with('success', 'Produk berhasil dihapus');
    }

    public function updateStock(Request $request, Product $product): JsonResponse
    {
        $data = $request->validate([
            'stock'  => 'required|integer|min:0',
            'reason' => 'nullable|string|max:255',
        ]);

        $change     = $data['stock'] - $product->stock;
        $product->update(['stock' => $data['stock']]);

        StockLog::create([
            'product_id'  => $product->id,
            'change'      => $change,
            'stock_after' => $data['stock'],
            'reason'      => $data['reason'] ?? 'adjustment',
            'created_by'  => auth()->id(),
        ]);

        return response()->json(['success' => true, 'stock' => $product->stock]);
    }

    public function toggleProduct(Request $request, Product $product): JsonResponse
    {
        $product->update(['is_active' => !$product->is_active]);
        return response()->json(['is_active' => $product->is_active]);
    }

    // ─────────────────────────────────────────────────
    // CATEGORIES
    // ─────────────────────────────────────────────────

    public function categories(): Response
    {
        return Inertia::render('Admin/Categories', [
            'categories' => Category::withCount('products')->get(),
        ]);
    }

    public function storeCategory(Request $request): RedirectResponse
    {
        $request->validate(['name' => 'required|string|max:100']);
        Category::create([
            'name'      => $request->name,
            'slug'      => \Illuminate\Support\Str::slug($request->name),
            'is_active' => true,
        ]);
        return back()->with('success', 'Kategori berhasil dibuat');
    }

    public function updateCategory(Request $request, Category $category): RedirectResponse
    {
        $request->validate(['name' => 'sometimes|string|max:100', 'is_active' => 'sometimes|boolean']);
        $data = $request->only(['is_active']);
        if ($request->has('name')) {
            $data['name'] = $request->name;
            $data['slug'] = \Illuminate\Support\Str::slug($request->name);
        }
        $category->update($data);
        return back()->with('success', 'Kategori diperbarui');
    }

    public function destroyCategory(Category $category): RedirectResponse
    {
        $category->delete();
        return back()->with('success', 'Kategori dihapus');
    }

    // ─────────────────────────────────────────────────
    // BANNERS
    // ─────────────────────────────────────────────────

    public function banners(): Response
    {
        return Inertia::render('Admin/Banners', [
            'banners' => Banner::orderBy('sort_order')->get(),
        ]);
    }

    public function storeBanner(Request $request): RedirectResponse
    {
        $request->validate([
            'title'    => 'required|string|max:255',
            'image'    => 'required|image|max:3072',
            'link_url' => 'nullable|url',
        ]);

        $path = $request->file('image')->store('banners', 'public');
        Banner::create([
            'title'      => $request->title,
            'image'      => Storage::url($path),
            'link_url'   => $request->link_url,
            'is_active'  => true,
            'sort_order' => Banner::max('sort_order') + 1,
        ]);

        return back()->with('success', 'Banner berhasil diunggah');
    }

    public function destroyBanner(Banner $banner): RedirectResponse
    {
        $banner->delete();
        return back()->with('success', 'Banner dihapus');
    }

    public function toggleBanner(Banner $banner): JsonResponse
    {
        $banner->update(['is_active' => !$banner->is_active]);
        return response()->json(['is_active' => $banner->is_active]);
    }

    // ─────────────────────────────────────────────────
    // SETTINGS
    // ─────────────────────────────────────────────────

    public function settings(): Response
    {
        // Diambil dari cache (warm from DB jika cold)
        $settings = Setting::all_cached();

        return Inertia::render('Admin/Settings', compact('settings'));
    }

    public function saveSettings(Request $request): RedirectResponse
    {
        $allowed = [
            'store_name', 'store_whatsapp', 'store_address',
            'store_instagram', 'store_tiktok',
            'midtrans_client_key', 'shipping_origin_city',
        ];

        foreach ($allowed as $key) {
            if ($request->has($key)) {
                Setting::set($key, $request->input($key));
            }
        }

        // Clear all cache after save
        Setting::clearAllCache();

        return back()->with('success', 'Pengaturan tersimpan');
    }

    // ─────────────────────────────────────────────────
    // REPORTS
    // ─────────────────────────────────────────────────

    public function reports(Request $request): Response
    {
        $period = $request->get('period', '30'); // days

        // Revenue per day — SQL aggregation
        $dailyRevenue = DB::table('orders')
            ->select(
                DB::raw('DATE(created_at) as date'),
                DB::raw('SUM(total) as revenue'),
                DB::raw('COUNT(*) as count')
            )
            ->where('payment_status', 'paid')
            ->where('created_at', '>=', now()->subDays((int)$period))
            ->groupBy(DB::raw('DATE(created_at)'))
            ->orderBy('date')
            ->get();

        // Top 10 produk terlaris — SQL aggregation
        $topProducts = DB::table('order_items')
            ->join('orders', 'orders.id', '=', 'order_items.order_id')
            ->select(
                'order_items.product_name',
                DB::raw('SUM(order_items.quantity) as total_sold'),
                DB::raw('SUM(order_items.total_price) as total_revenue')
            )
            ->where('orders.payment_status', 'paid')
            ->groupBy('order_items.product_name')
            ->orderByDesc('total_sold')
            ->limit(10)
            ->get();

        // Summary totals — SQL aggregation
        $summary = DB::table('orders')
            ->select(
                DB::raw('COUNT(*) as total_orders'),
                DB::raw('SUM(CASE WHEN payment_status = "paid" THEN total ELSE 0 END) as total_revenue'),
                DB::raw('SUM(CASE WHEN payment_status = "paid" THEN 1 ELSE 0 END) as paid_orders'),
                DB::raw('SUM(CASE WHEN payment_status = "pending" THEN 1 ELSE 0 END) as pending_orders')
            )
            ->where('created_at', '>=', now()->subDays((int)$period))
            ->first();

        return Inertia::render('Admin/Reports', compact('dailyRevenue', 'topProducts', 'summary', 'period'));
    }

    public function exportCsv(Request $request): StreamedResponse
    {
        $period = $request->get('period', '30');

        $orders = Order::with('items')
            ->where('payment_status', 'paid')
            ->where('created_at', '>=', now()->subDays((int)$period))
            ->orderBy('created_at')
            ->get();

        $filename = 'laporan-penjualan-' . now()->format('Y-m-d') . '.csv';

        return response()->streamDownload(function () use ($orders) {
            $handle = fopen('php://output', 'w');
            // BOM for Excel UTF-8
            fprintf($handle, chr(0xEF).chr(0xBB).chr(0xBF));
            fputcsv($handle, ['No. Order', 'Tanggal', 'Pelanggan', 'Email', 'Produk', 'Total', 'Status']);

            foreach ($orders as $order) {
                $products = $order->items->map(fn($i) => "{$i->product_name} ({$i->product_size}) x{$i->quantity}")->join('; ');
                fputcsv($handle, [
                    $order->order_number,
                    $order->created_at->format('d/m/Y'),
                    $order->customer_first_name . ' ' . $order->customer_last_name,
                    $order->customer_email,
                    $products,
                    $order->total,
                    $order->payment_status,
                ]);
            }
            fclose($handle);
        }, $filename, ['Content-Type' => 'text/csv; charset=UTF-8']);
    }

    // ─────────────────────────────────────────────────
    // HELPERS
    // ─────────────────────────────────────────────────

    private function buildWaLink(Order $order): string
    {
        $wa    = Setting::get('store_whatsapp', '');
        $phone = preg_replace('/[^0-9]/', '', $order->customer_phone);
        if (!$phone) return '';

        $resi    = $order->tracking_number ?? '-';
        $message = urlencode(
            "Halo {$order->customer_first_name}, pesanan Anda ({$order->order_number}) telah dikirim.\n" .
            "Nomor resi: *{$resi}*\nTerima kasih telah berbelanja! 🙏"
        );
        return "https://wa.me/{$phone}?text={$message}";
    }
}
