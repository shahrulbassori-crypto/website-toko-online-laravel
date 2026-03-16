import React from 'react';
import { Head, Link } from '@inertiajs/react';
import { CheckCircle, XCircle, Clock } from 'lucide-react';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Button } from '@/Components/ui/Button';
import { useCartStore } from '@/stores/useCartStore';

interface CheckoutResultProps {
    order_id: string;
    status_code: string;
}

const CheckoutResult: React.FC<CheckoutResultProps> = ({ order_id, status_code }) => {
    const clearCart = useCartStore((state) => state.clearCart);

    React.useEffect(() => {
        // Clear cart on success
        if (status_code === '200') {
            clearCart();
        }
    }, [status_code]);

    const getStatusInfo = () => {
        switch (status_code) {
            case '200':
                return {
                    icon: CheckCircle,
                    title: 'Pembayaran Berhasil!',
                    message: 'Terima kasih atas pembelian Anda. Pesanan Anda sedang diproses.',
                    color: 'text-green-500',
                };
            case '201':
                return {
                    icon: Clock,
                    title: 'Menunggu Pembayaran',
                    message: 'Silakan selesaikan pembayaran Anda untuk melanjutkan pesanan.',
                    color: 'text-yellow-500',
                };
            default:
                return {
                    icon: XCircle,
                    title: 'Pembayaran Gagal',
                    message: 'Terjadi kesalahan dalam proses pembayaran. Silakan coba lagi.',
                    color: 'text-red-500',
                };
        }
    };

    const status = getStatusInfo();
    const StatusIcon = status.icon;

    return (
        <>
            <Head title="Hasil Checkout - Avif Dev" />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1 bg-earth-50 py-12">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="mx-auto max-w-2xl text-center">
                            <StatusIcon className={`mx-auto mb-6 h-24 w-24 ${status.color}`} />
                            <h1 className="mb-4 font-heading text-3xl font-bold text-earth-900 md:text-4xl">
                                {status.title}
                            </h1>
                            <p className="mb-6 text-lg text-earth-600">
                                {status.message}
                            </p>
                            {order_id && (
                                <p className="mb-8 text-sm text-earth-500">
                                    Nomor Pesanan: <span className="font-mono font-medium">{order_id}</span>
                                </p>
                            )}
                            <div className="flex flex-col gap-4 sm:flex-row sm:justify-center">
                                <Link href="/catalog">
                                    <Button variant="outline" size="lg">
                                        Kembali ke Katalog
                                    </Button>
                                </Link>
                                {status_code === '200' && (
                                    <Link href="/">
                                        <Button variant="primary" size="lg">
                                            Kembali ke Beranda
                                        </Button>
                                    </Link>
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

export default CheckoutResult;
