import React, { useState, useEffect } from 'react';
import { Head, Link } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles, Package, Truck, ChevronLeft, ChevronRight } from 'lucide-react';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent } from '@/Components/ui/Card';
import { Product } from '@/types';
import { formatRupiah } from '@/lib/utils';

interface Banner {
    id: number;
    title: string;
    image: string;
    link_url: string | null;
}

interface LandingProps {
    featuredProducts: Product[];
    banners: Banner[];
}

const Landing: React.FC<LandingProps> = ({ featuredProducts, banners }) => {
    const [currentSlide, setCurrentSlide] = useState(0);

    const benefits = [
        { icon: Sparkles, title: 'Kualitas Premium', description: 'Bahan pilihan yang nyaman dan tahan lama' },
        { icon: Package, title: 'Cocok Sesuai Selera', description: 'Desain modern dengan ukuran lengkap' },
        { icon: Truck, title: 'Pengiriman Cepat', description: 'Sampai ke seluruh Indonesia' },
    ];

    // Auto-slide banner setiap 4 detik
    useEffect(() => {
        if (banners.length <= 1) return;
        const timer = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % banners.length);
        }, 4000);
        return () => clearInterval(timer);
    }, [banners.length]);

    const prevSlide = () => setCurrentSlide(prev => (prev - 1 + banners.length) % banners.length);
    const nextSlide = () => setCurrentSlide(prev => (prev + 1) % banners.length);

    return (
        <>
            <Head title="Home - Avif Dev" />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1">
                    {/* ── Banner Slider ── */}
                    {banners.length > 0 ? (
                        <section className="relative overflow-hidden bg-gray-100" style={{ minHeight: '320px' }}>
                            <AnimatePresence mode="wait">
                                <motion.div
                                    key={currentSlide}
                                    initial={{ opacity: 0, x: 60 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -60 }}
                                    transition={{ duration: 0.4 }}
                                    className="w-full"
                                >
                                    {banners[currentSlide].link_url ? (
                                        <a href={banners[currentSlide].link_url!} target="_blank" rel="noopener noreferrer">
                                            <img
                                                src={banners[currentSlide].image}
                                                alt={banners[currentSlide].title}
                                                className="w-full object-cover"
                                                style={{ maxHeight: '480px', minHeight: '220px' }}
                                            />
                                        </a>
                                    ) : (
                                        <img
                                            src={banners[currentSlide].image}
                                            alt={banners[currentSlide].title}
                                            className="w-full object-cover"
                                            style={{ maxHeight: '480px', minHeight: '220px' }}
                                        />
                                    )}
                                </motion.div>
                            </AnimatePresence>

                            {/* Controls (tampil hanya jika > 1 banner) */}
                            {banners.length > 1 && (
                                <>
                                    <button onClick={prevSlide}
                                        className="absolute left-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60 transition-colors">
                                        <ChevronLeft className="h-5 w-5" />
                                    </button>
                                    <button onClick={nextSlide}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full bg-black/40 p-2 text-white hover:bg-black/60 transition-colors">
                                        <ChevronRight className="h-5 w-5" />
                                    </button>

                                    {/* Dot indicator */}
                                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 gap-1.5">
                                        {banners.map((_, i) => (
                                            <button key={i} onClick={() => setCurrentSlide(i)}
                                                className={`h-2 rounded-full transition-all ${i === currentSlide ? 'w-6 bg-white' : 'w-2 bg-white/50'}`} />
                                        ))}
                                    </div>
                                </>
                            )}
                        </section>
                    ) : (
                        /* Fallback hero jika belum ada banner */
                        <section className="relative overflow-hidden bg-gradient-to-br from-brand-cream via-brand-sage/20 to-brand-petal/30 py-20 md:py-32">
                            <div className="container mx-auto px-4 md:px-6">
                                <motion.div
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.6 }}
                                    className="mx-auto max-w-3xl text-center"
                                >
                                    <h1 className="mb-6 font-heading text-4xl font-bold leading-tight text-earth-900 md:text-6xl">
                                        Fashion Muslim Modern
                                        <span className="block text-brand-teal">untuk Keseharian Anda</span>
                                    </h1>
                                    <p className="mb-8 text-lg text-earth-600 md:text-xl">
                                        Koleksi gamis, koko, dan hijab dengan desain kontemporer.
                                    </p>
                                    <Link href="/catalog">
                                        <Button size="lg" variant="primary">Jelajahi Koleksi</Button>
                                    </Link>
                                </motion.div>
                            </div>
                        </section>
                    )}

                    {/* ── Benefits Section ── */}
                    <section className="py-16 md:py-24">
                        <div className="container mx-auto px-4 md:px-6">
                            <div className="grid gap-8 md:grid-cols-3">
                                {benefits.map((benefit, index) => (
                                    <motion.div
                                        key={benefit.title}
                                        initial={{ opacity: 0, y: 20 }}
                                        whileInView={{ opacity: 1, y: 0 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.5, delay: index * 0.1 }}
                                    >
                                        <Card className="text-center">
                                            <CardContent className="p-8">
                                                <benefit.icon className="mx-auto mb-4 h-12 w-12 text-brand-teal" />
                                                <h3 className="mb-2 font-heading text-xl font-bold text-earth-900">{benefit.title}</h3>
                                                <p className="text-earth-600">{benefit.description}</p>
                                            </CardContent>
                                        </Card>
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    </section>

                    {/* ── Featured Products ── */}
                    <section className="bg-earth-50 py-16 md:py-24">
                        <div className="container mx-auto px-4 md:px-6">
                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                className="mb-12 text-center"
                            >
                                <h2 className="mb-4 font-heading text-3xl font-bold text-earth-900 md:text-4xl">Produk Pilihan</h2>
                                <p className="text-earth-600">Koleksi terbaik kami untuk Anda</p>
                            </motion.div>

                            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                                {featuredProducts.map((product, index) => (
                                    <motion.div
                                        key={product.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        whileInView={{ opacity: 1, scale: 1 }}
                                        viewport={{ once: true }}
                                        transition={{ duration: 0.4, delay: index * 0.1 }}
                                    >
                                        <Link href={`/product/${product.slug}`}>
                                            <Card className="group cursor-pointer overflow-hidden transition-all hover:shadow-xl">
                                                <div className="aspect-[3/4] overflow-hidden bg-gray-100">
                                                    {product.image ? (
                                                        <img
                                                            src={product.image}
                                                            alt={product.name}
                                                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                                                        />
                                                    ) : (
                                                        <div className="flex h-full items-center justify-center">
                                                            <Package className="h-16 w-16 text-gray-300" />
                                                        </div>
                                                    )}
                                                </div>
                                                <CardContent className="p-4">
                                                    <p className="mb-1 text-xs font-medium uppercase tracking-wider text-brand-teal">
                                                        {product.category}
                                                    </p>
                                                    <h3 className="mb-2 font-heading text-lg font-semibold text-earth-900">{product.name}</h3>
                                                    <p className="text-xl font-bold text-earth-900">{formatRupiah(product.price)}</p>
                                                </CardContent>
                                            </Card>
                                        </Link>
                                    </motion.div>
                                ))}
                            </div>

                            <motion.div
                                initial={{ opacity: 0 }}
                                whileInView={{ opacity: 1 }}
                                viewport={{ once: true }}
                                className="mt-12 text-center"
                            >
                                <Link href="/catalog">
                                    <Button variant="outline">Lihat Semua Produk</Button>
                                </Link>
                            </motion.div>
                        </div>
                    </section>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default Landing;
