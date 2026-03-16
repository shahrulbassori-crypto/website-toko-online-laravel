import React from 'react';
import { Head, Link, router } from '@inertiajs/react';
import { ShoppingCart, Eye } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Card, CardContent } from '@/Components/ui/Card';
import { Skeleton } from '@/Components/ui/Skeleton';
import { Product } from '@/types';
import { formatRupiah } from '@/lib/utils';
import { useCartStore } from '@/stores/useCartStore';

interface CatalogProps {
    products: Product[];
    categories: { id: number; name: string; slug: string }[];
}

const Catalog: React.FC<CatalogProps> = ({ products, categories }) => {
    const [selectedCategory, setSelectedCategory] = React.useState('All');
    const [loading, setLoading] = React.useState(false);
    const { addItem, items } = useCartStore();

    const handleCategoryFilter = (categorySlug: string) => {
        setSelectedCategory(categorySlug);
        setLoading(true);

        if (categorySlug === 'All') {
            router.get('/catalog', {}, {
                preserveState: true,
                onFinish: () => setLoading(false),
            });
        } else {
            router.get('/catalog', { category: categorySlug }, {
                preserveState: true,
                onFinish: () => setLoading(false),
            });
        }
    };

    const handleAddToCart = (e: React.MouseEvent, product: Product) => {
        e.preventDefault();
        e.stopPropagation();

        if (!product.sizes || product.sizes.length === 0) {
            toast.error('Produk ini tidak memiliki ukuran');
            return;
        }

        if (product.sizes.length === 1) {
            addItem(product, product.sizes[0], 1);
            toast.success(`${product.name} ditambahkan ke keranjang`, {
                action: {
                    label: 'Lihat Keranjang',
                    onClick: () => router.visit('/cart'),
                },
            });
        } else {
            router.visit(`/product/${product.slug}`);
        }
    };

    const getCartCount = (productId: number) =>
        items
            .filter((i) => i.id === productId)
            .reduce((sum, i) => sum + i.quantity, 0);

    return (
        <>
            <Head title="Katalog - Avif Dev" />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1 bg-earth-50 py-12">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="mb-8">
                            <h1 className="mb-4 font-heading text-3xl font-bold text-earth-900 md:text-4xl">
                                Katalog Produk
                            </h1>
                            <p className="text-earth-600">
                                Temukan koleksi fashion muslim terbaik untuk Anda
                            </p>
                        </div>

                        <div className="flex flex-col gap-8 lg:flex-row">
                            {/* Sidebar Filters */}
                            <aside className="lg:w-64">
                                <Card>
                                    <CardContent className="p-6">
                                        <h3 className="mb-4 font-heading font-bold text-earth-900">
                                            Kategori
                                        </h3>
                                        <div className="space-y-2">
                                            <button
                                                onClick={() => handleCategoryFilter('All')}
                                                className={`block w-full rounded-md px-4 py-2 text-left text-sm transition ${selectedCategory === 'All'
                                                        ? 'bg-brand-teal text-white'
                                                        : 'bg-earth-100 text-earth-600 hover:bg-earth-200'
                                                    }`}
                                            >
                                                Semua Produk
                                            </button>
                                            {categories.map((category) => (
                                                <button
                                                    key={category.id}
                                                    onClick={() => handleCategoryFilter(category.slug)}
                                                    className={`block w-full rounded-md px-4 py-2 text-left text-sm transition ${selectedCategory === category.slug
                                                            ? 'bg-brand-teal text-white'
                                                            : 'bg-earth-100 text-earth-600 hover:bg-earth-200'
                                                        }`}
                                                >
                                                    {category.name}
                                                </button>
                                            ))}
                                        </div>
                                    </CardContent>
                                </Card>
                            </aside>

                            {/* Product Grid */}
                            <div className="flex-1">
                                {loading ? (
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {[...Array(6)].map((_, i) => (
                                            <div key={i} className="space-y-4">
                                                <Skeleton className="aspect-[3/4] w-full" />
                                                <Skeleton className="h-4 w-3/4" />
                                                <Skeleton className="h-4 w-1/2" />
                                            </div>
                                        ))}
                                    </div>
                                ) : products.length > 0 ? (
                                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                                        {products.map((product) => {
                                            const cartCount = getCartCount(product.id);
                                            return (
                                                <Link key={product.id} href={`/product/${product.slug}`}>
                                                    <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-xl">
                                                        {/* Product Image */}
                                                        <div className="relative aspect-[3/4] overflow-hidden bg-earth-200">
                                                            <img
                                                                src={product.image}
                                                                alt={product.name}
                                                                className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                            />
                                                            {/* Cart badge */}
                                                            {cartCount > 0 && (
                                                                <div className="absolute left-2 top-2 flex items-center gap-1 rounded-full bg-brand-teal px-2 py-0.5 text-xs font-bold text-white shadow">
                                                                    <ShoppingCart className="h-3 w-3" />
                                                                    {cartCount}
                                                                </div>
                                                            )}
                                                            {/* Hover overlay */}
                                                            <div className="absolute inset-0 flex items-end justify-center gap-2 bg-black/0 p-3 opacity-0 transition-all group-hover:bg-black/10 group-hover:opacity-100">
                                                                <button
                                                                    onClick={(e) => handleAddToCart(e, product)}
                                                                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-brand-teal px-3 py-2 text-sm font-semibold text-white shadow-lg transition hover:bg-brand-teal/90"
                                                                >
                                                                    <ShoppingCart className="h-4 w-4" />
                                                                    {product.sizes?.length > 1 ? 'Pilih Ukuran' : 'Tambah ke Keranjang'}
                                                                </button>
                                                                <Link
                                                                    href={`/product/${product.slug}`}
                                                                    onClick={(e) => e.stopPropagation()}
                                                                    className="flex items-center justify-center rounded-lg bg-white px-3 py-2 shadow-lg transition hover:bg-earth-50"
                                                                >
                                                                    <Eye className="h-4 w-4 text-earth-700" />
                                                                </Link>
                                                            </div>
                                                        </div>

                                                        <CardContent className="p-4">
                                                            <p className="mb-1 text-xs font-medium uppercase tracking-wider text-brand-teal">
                                                                {product.category}
                                                            </p>
                                                            <h3 className="mb-2 font-heading text-lg font-semibold text-earth-900 line-clamp-1">
                                                                {product.name}
                                                            </h3>
                                                            <p className="text-xl font-bold text-earth-900">
                                                                {formatRupiah(product.price)}
                                                            </p>
                                                        </CardContent>
                                                    </Card>
                                                </Link>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="flex h-64 items-center justify-center">
                                        <p className="text-earth-500">Tidak ada produk ditemukan</p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default Catalog;
