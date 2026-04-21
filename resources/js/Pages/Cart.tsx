import React, { useEffect, useState } from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { Minus, Plus, Trash2, ShoppingBag, ArrowLeft, ArrowRight, Check, AlertTriangle } from 'lucide-react';
import { toast } from 'sonner';
import Modal from '@/Components/Modal';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent } from '@/Components/ui/Card';
import { useCartStore } from '@/stores/useCartStore';
import { formatRupiah } from '@/lib/utils';

const Cart: React.FC = () => {
    const {
        items,
        selectedCartIds,
        selectionInitialized,
        removeItem,
        updateQuantity,
        clearCart,
        initializeSelection,
        toggleSelectedItem,
        toggleSelectAll,
        selectedItems,
        selectedTotalPrice,
        areAllItemsSelected,
    } = useCartStore();
    const [showSelectionAlert, setShowSelectionAlert] = useState(false);

    useEffect(() => {
        initializeSelection();
    }, [initializeSelection]);

    const selectedProducts = selectionInitialized ? selectedItems() : items;
    const subtotal = selectionInitialized
        ? selectedTotalPrice()
        : items.reduce((total, item) => total + (item.price * item.quantity), 0);
    const allItemsSelected = selectionInitialized ? areAllItemsSelected() : items.length > 0;

    const handleRemove = (cartId: string, name: string) => {
        removeItem(cartId);
        toast.success(`${name} dihapus dari keranjang`);
    };

    const handleClearCart = () => {
        if (confirm('Kosongkan semua keranjang?')) {
            clearCart();
            toast.success('Keranjang berhasil dikosongkan');
        }
    };

    const handleProceedToCheckout = () => {
        if (selectedProducts.length === 0) {
            setShowSelectionAlert(true);
            return;
        }

        router.visit('/checkout');
    };

    if (items.length === 0) {
        return (
            <>
                <Head title="Keranjang - Toko Online" />
                <div className="flex min-h-screen flex-col">
                    <Navbar />
                    <main className="flex-1 bg-earth-50 py-20">
                        <div className="container mx-auto px-4 md:px-6">
                            <div className="mx-auto max-w-md text-center">
                                <div className="mx-auto mb-6 flex h-28 w-28 items-center justify-center rounded-full bg-earth-100">
                                    <ShoppingBag className="h-14 w-14 text-earth-400" />
                                </div>
                                <h1 className="mb-3 font-heading text-3xl font-bold text-earth-900">
                                    Keranjang Kosong
                                </h1>
                                <p className="mb-8 text-earth-600">
                                    Belum ada produk yang ditambahkan ke keranjang.
                                </p>
                                <Link href="/catalog">
                                    <Button variant="primary" size="lg">
                                        <ArrowLeft className="mr-2 h-4 w-4" />
                                        Mulai Belanja
                                    </Button>
                                </Link>
                            </div>
                        </div>
                    </main>
                    <Footer />
                </div>
            </>
        );
    }

    return (
        <>
            <Head title="Keranjang - Toko Online" />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1 bg-earth-50 py-12">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="mb-8 flex items-center justify-between">
                            <div>
                                <h1 className="font-heading text-3xl font-bold text-earth-900">
                                    Keranjang Belanja
                                </h1>
                                <p className="mt-1 text-earth-600">
                                    {items.length} produk
                                </p>
                            </div>
                            <button
                                onClick={handleClearCart}
                                className="flex items-center gap-2 text-sm text-red-500 transition hover:text-red-700"
                            >
                                <Trash2 className="h-4 w-4" />
                                Kosongkan
                            </button>
                        </div>

                        <div className="grid gap-8 lg:grid-cols-3">
                            <div className="space-y-4 lg:col-span-2">
                                <div className="flex flex-col gap-3 rounded-xl border border-earth-200 bg-white px-4 py-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
                                    <button
                                        type="button"
                                        onClick={toggleSelectAll}
                                        className="inline-flex items-center gap-3 text-left text-sm font-medium text-earth-800 transition hover:text-brand-teal"
                                    >
                                        <span
                                            className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition ${
                                                allItemsSelected
                                                    ? 'border-brand-teal bg-brand-teal text-white'
                                                    : 'border-earth-300 bg-white text-transparent'
                                            }`}
                                        >
                                            <Check className="h-4 w-4" />
                                        </span>
                                        <span>
                                            {allItemsSelected ? 'Batalkan pilih semua' : 'Pilih semua produk'}
                                        </span>
                                    </button>

                                    <p className="text-sm text-earth-600">
                                        {selectedProducts.length} dari {items.length} produk dipilih
                                    </p>
                                </div>

                                {items.map((item) => {
                                    const isSelected = selectionInitialized
                                        ? selectedCartIds.includes(item.cartId)
                                        : true;

                                    return (
                                        <Card
                                            key={item.cartId}
                                            className={`overflow-hidden transition-all ${
                                                isSelected ? 'ring-1 ring-brand-teal/25' : ''
                                            }`}
                                        >
                                            <CardContent className="p-0">
                                                <div className="flex gap-4 p-4 sm:p-6">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleSelectedItem(item.cartId)}
                                                        className="mt-1 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-md focus:outline-none focus:ring-2 focus:ring-brand-teal focus:ring-offset-2"
                                                        aria-label={`Pilih ${item.name}`}
                                                        aria-pressed={isSelected}
                                                    >
                                                        <span
                                                            className={`flex h-6 w-6 items-center justify-center rounded-md border-2 transition ${
                                                                isSelected
                                                                    ? 'border-brand-teal bg-brand-teal text-white'
                                                                    : 'border-earth-300 bg-white text-transparent'
                                                            }`}
                                                        >
                                                            <Check className="h-4 w-4" />
                                                        </span>
                                                    </button>

                                                    <Link href={`/product/${item.slug}`}>
                                                        <div className="h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-earth-100 sm:h-28 sm:w-28">
                                                            <img
                                                                src={item.image || '/placeholder.png'}
                                                                alt={item.name}
                                                                className="h-full w-full object-cover transition-transform hover:scale-105"
                                                            />
                                                        </div>
                                                    </Link>

                                                    <div className="flex flex-1 flex-col">
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <p className="mb-1 text-xs font-medium uppercase tracking-wider text-brand-teal">
                                                                    {item.category}
                                                                </p>
                                                                <Link href={`/product/${item.slug}`}>
                                                                    <h3 className="font-heading text-base font-semibold text-earth-900 transition hover:text-brand-teal sm:text-lg">
                                                                        {item.name}
                                                                    </h3>
                                                                </Link>
                                                                <p className="mt-1 text-sm text-earth-500">
                                                                    Ukuran: <span className="font-medium text-earth-700">{item.selectedSize}</span>
                                                                </p>
                                                            </div>
                                                            <button
                                                                onClick={() => handleRemove(item.cartId, item.name)}
                                                                className="ml-2 rounded-full p-1.5 text-earth-400 transition hover:bg-red-50 hover:text-red-500"
                                                                title="Hapus"
                                                            >
                                                                <Trash2 className="h-4 w-4" />
                                                            </button>
                                                        </div>

                                                        <div className="mt-auto flex items-center justify-between pt-3">
                                                            <div className="flex items-center gap-1 rounded-lg border border-earth-200 bg-white">
                                                                <button
                                                                    onClick={() => updateQuantity(item.cartId, item.quantity - 1)}
                                                                    className="flex h-8 w-8 items-center justify-center rounded-l-lg text-earth-600 transition hover:bg-earth-50"
                                                                >
                                                                    <Minus className="h-3.5 w-3.5" />
                                                                </button>
                                                                <span className="w-10 text-center text-sm font-semibold text-earth-900">
                                                                    {item.quantity}
                                                                </span>
                                                                <button
                                                                    onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                                                                    disabled={item.stock !== undefined && item.quantity >= item.stock}
                                                                    className="flex h-8 w-8 items-center justify-center rounded-r-lg text-earth-600 transition hover:bg-earth-50 disabled:cursor-not-allowed disabled:opacity-40"
                                                                >
                                                                    <Plus className="h-3.5 w-3.5" />
                                                                </button>
                                                            </div>
                                                            <p className="text-base font-bold text-earth-900">
                                                                {formatRupiah(item.price * item.quantity)}
                                                            </p>
                                                        </div>

                                                        {item.stock !== undefined && item.quantity >= item.stock && (
                                                            <p className="mt-1 text-xs text-amber-600">
                                                                Stok tersisa: {item.stock}
                                                            </p>
                                                        )}
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    );
                                })}

                                <Link href="/catalog" className="inline-flex items-center gap-2 text-sm text-brand-teal transition hover:text-brand-teal/80">
                                    <ArrowLeft className="h-4 w-4" />
                                    Lanjutkan Belanja
                                </Link>
                            </div>

                            <div className="lg:col-span-1">
                                <div className="sticky top-24 rounded-xl bg-white p-6 shadow-sm">
                                    <h2 className="mb-5 font-heading text-xl font-bold text-earth-900">
                                        Ringkasan Pesanan
                                    </h2>

                                    <div className="mb-4 space-y-2 border-b border-earth-100 pb-4">
                                        {selectedProducts.length > 0 ? (
                                            selectedProducts.map((item) => (
                                                <div key={item.cartId} className="flex justify-between text-sm text-earth-700">
                                                    <span className="flex-1 truncate pr-2">
                                                        {item.name} ({item.selectedSize}) x{item.quantity}
                                                    </span>
                                                    <span className="font-medium">
                                                        {formatRupiah(item.price * item.quantity)}
                                                    </span>
                                                </div>
                                            ))
                                        ) : (
                                            <p className="text-sm text-earth-500">
                                                Pilih produk yang ingin Anda checkout.
                                            </p>
                                        )}
                                    </div>

                                    <div className="mb-2 flex justify-between text-earth-700">
                                        <span>Subtotal</span>
                                        <span className="font-medium">{formatRupiah(subtotal)}</span>
                                    </div>
                                    <div className="mb-5 flex justify-between text-xs text-earth-500">
                                        <span>Ongkos kirim</span>
                                        <span>Dihitung saat checkout</span>
                                    </div>

                                    <div className="mb-6 flex justify-between border-t border-earth-100 pt-4 text-lg font-bold text-earth-900">
                                        <span>Total</span>
                                        <span>{formatRupiah(subtotal)}</span>
                                    </div>

                                    <Button
                                        variant="primary"
                                        size="lg"
                                        className="w-full"
                                        onClick={handleProceedToCheckout}
                                    >
                                        Lanjut ke Checkout
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>

            <Modal show={showSelectionAlert} maxWidth="sm" onClose={() => setShowSelectionAlert(false)}>
                <div className="p-6 text-center">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-amber-100 text-amber-500">
                        <AlertTriangle className="h-8 w-8" />
                    </div>
                    <h2 className="mt-4 font-heading text-2xl font-bold text-earth-900">
                        Pilih Produk Dulu
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-earth-600">
                        Anda belum memilih produk apapun.
                    </p>
                    <Button
                        type="button"
                        variant="primary"
                        className="mt-6 w-full"
                        onClick={() => setShowSelectionAlert(false)}
                    >
                        Mengerti
                    </Button>
                </div>
            </Modal>
        </>
    );
};

export default Cart;
