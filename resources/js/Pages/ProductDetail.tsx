import React from 'react';
import { Head, router } from '@inertiajs/react';
import { ArrowRight, Minus, Plus, ShoppingCart } from 'lucide-react';
import { toast } from 'sonner';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Button } from '@/Components/ui/Button';
import { Card, CardContent } from '@/Components/ui/Card';
import { Select } from '@/Components/ui/Select';
import { Product } from '@/types';
import { formatRupiah } from '@/lib/utils';
import { useCartStore } from '@/stores/useCartStore';
import axios from 'axios';

interface ProductDetailProps {
    product: Product;
}

interface District {
    district_id: string;
    district_name: string;
}

interface Village {
    village_id: string;
    village_name: string;
}

const ProductDetail: React.FC<ProductDetailProps> = ({ product }) => {
    const [selectedSize, setSelectedSize] = React.useState(product.sizes[0] || '');
    const [quantity, setQuantity] = React.useState(1);
    const [provinces, setProvinces] = React.useState<any[]>([]);
    const [cities, setCities] = React.useState<any[]>([]);
    const [districts, setDistricts] = React.useState<District[]>([]);
    const [villages, setVillages] = React.useState<Village[]>([]);
    const [selectedProvince, setSelectedProvince] = React.useState('');
    const [selectedCity, setSelectedCity] = React.useState('');
    const [selectedDistrict, setSelectedDistrict] = React.useState('');
    const [selectedVillage, setSelectedVillage] = React.useState('');
    const [courier, setCourier] = React.useState<'jne' | 'pos' | 'tiki'>('jne');
    const [shippingCosts, setShippingCosts] = React.useState<any[]>([]);
    const [loadingShipping, setLoadingShipping] = React.useState(false);

    const addItem = useCartStore((state) => state.addItem);

    React.useEffect(() => {
        fetchProvinces();
    }, []);

    const fetchProvinces = async () => {
        try {
            const response = await axios.get('/api/shipping/provinces');
            // Extract data from response wrapper {success: true, data: [...]}
            setProvinces(response.data?.data || []);
        } catch (error) {
            console.error('Failed to fetch provinces', error);
            setProvinces([]); // Fallback to empty array
        }
    };

    const fetchCities = async (provinceId: string) => {
        try {
            const response = await axios.get(`/api/shipping/cities?province_id=${provinceId}`);
            // Extract data from response wrapper {success: true, data: [...]}
            setCities(response.data?.data || []);
            setSelectedCity('');
            setDistricts([]);
            setVillages([]);
            setSelectedDistrict('');
            setSelectedVillage('');
            setShippingCosts([]);
        } catch (error) {
            console.error('Failed to fetch cities', error);
            setCities([]); // Fallback to empty array
        }
    };

    const fetchDistricts = async (cityId: string) => {
        try {
            const response = await axios.get(`/api/shipping/districts?city_id=${cityId}`);
            setDistricts(response.data?.data || []);
            setSelectedDistrict('');
            setVillages([]);
            setSelectedVillage('');
            setShippingCosts([]);
        } catch (error) {
            console.error('Failed to fetch districts', error);
            setDistricts([]);
        }
    };

    const fetchVillages = async (districtId: string) => {
        try {
            const response = await axios.get(`/api/shipping/villages?district_id=${districtId}`);
            setVillages(response.data?.data || []);
            setSelectedVillage('');
            setShippingCosts([]);
        } catch (error) {
            console.error('Failed to fetch villages', error);
            setVillages([]);
        }
    };

    const calculateShipping = async () => {
        if (!selectedVillage) {
            toast.error('Pilih kelurahan/desa tujuan terlebih dahulu');
            return;
        }

        setLoadingShipping(true);
        try {
            const weight = 500 * quantity; // 500 grams per item
            const response = await axios.post('/api/shipping/cost', {
                destination: selectedVillage,  // Changed from selectedCity to selectedVillage
                weight,
                courier,
            });

            if (response.data?.data && response.data.data.length > 0) {
                setShippingCosts(response.data.data);  // Use response.data.data directly
            } else {
                toast.error('Tidak ada layanan pengiriman tersedia');
            }
        } catch (error) {
            toast.error('Gagal menghitung ongkir');
            console.error('Shipping calculation error', error);
        } finally {
            setLoadingShipping(false);
        }
    };

    const handleAddToCart = () => {
        if (!selectedSize) {
            toast.error('Pilih ukuran terlebih dahulu');
            return;
        }

        addItem(product, selectedSize, quantity);
        toast.success('Berhasil di tambahkan ke keranjang');
    };

    const handleCheckout = () => {
        router.visit('/checkout');
    };

    return (
        <>
            <Head title={`${product.name} - Avif Dev`} />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1 bg-earth-50 py-12">
                    <div className="container mx-auto px-4 md:px-6">
                        <div className="grid gap-8 lg:grid-cols-2">
                            {/* Product Image */}
                            <div className="aspect-square overflow-hidden rounded-2xl bg-earth-200">
                                <img
                                    src={product.image}
                                    alt={product.name}
                                    className="h-full w-full object-cover"
                                />
                            </div>

                            {/* Product Info */}
                            <div className="space-y-6">
                                <div>
                                    <p className="mb-2 text-sm font-medium uppercase tracking-wider text-brand-teal">
                                        {product.category}
                                    </p>
                                    <h1 className="mb-4 font-heading text-3xl font-bold text-earth-900 md:text-4xl">
                                        {product.name}
                                    </h1>
                                    <p className="mb-6 text-3xl font-bold text-earth-900">
                                        {formatRupiah(product.price)}
                                    </p>
                                    <p className="text-earth-600 leading-relaxed">
                                        {product.description}
                                    </p>
                                </div>

                                {/* Size Selection */}
                                <div>
                                    <label className="mb-3 block text-sm font-medium text-earth-900">
                                        Pilih Ukuran
                                    </label>
                                    <div className="flex flex-wrap gap-3">
                                        {product.sizes.map((size) => (
                                            <button
                                                key={size}
                                                onClick={() => setSelectedSize(size)}
                                                className={`rounded-lg border-2 px-6 py-3 text-sm font-medium transition ${selectedSize === size
                                                    ? 'border-brand-teal bg-brand-teal text-white'
                                                    : 'border-earth-300 bg-white text-earth-900 hover:border-earth-400'
                                                    }`}
                                            >
                                                {size}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Quantity */}
                                <div>
                                    <label className="mb-3 block text-sm font-medium text-earth-900">
                                        Jumlah
                                    </label>
                                    <div className="flex items-center gap-3">
                                        <button
                                            onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                            className="rounded-lg border-2 border-earth-300 bg-white p-2 transition hover:border-earth-400"
                                        >
                                            <Minus className="h-5 w-5 text-earth-900" />
                                        </button>
                                        <span className="w-12 text-center text-lg font-medium text-earth-900">
                                            {quantity}
                                        </span>
                                        <button
                                            onClick={() => setQuantity(quantity + 1)}
                                            className="rounded-lg border-2 border-earth-300 bg-white p-2 transition hover:border-earth-400"
                                        >
                                            <Plus className="h-5 w-5 text-earth-900" />
                                        </button>
                                    </div>
                                </div>

                                <div className="flex items-stretch gap-3">
                                    <Button
                                        onClick={handleAddToCart}
                                        size="lg"
                                        variant="outline"
                                        className="h-14 w-14 shrink-0 px-0"
                                        aria-label="Tambahkan ke Keranjang"
                                        title="Tambahkan ke Keranjang"
                                    >
                                        <ShoppingCart className="h-5 w-5" />
                                    </Button>
                                    <Button
                                        onClick={handleCheckout}
                                        size="lg"
                                        variant="primary"
                                        className="flex-1"
                                    >
                                        Checkout
                                        <ArrowRight className="ml-2 h-4 w-4" />
                                    </Button>
                                </div>

                                {/* Shipping Calculator */}
                                {/* <Card>
                                    <CardContent className="p-6">
                                        <h3 className="mb-4 font-heading font-bold text-earth-900">
                                            Cek Ongkos Kirim
                                        </h3>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-earth-900">
                                                    Provinsi
                                                </label>
                                                <Select
                                                    options={provinces.map((p) => ({
                                                        value: p.province_id,
                                                        label: p.province,
                                                    }))}
                                                    value={selectedProvince}
                                                    onChange={(value) => {
                                                        setSelectedProvince(value);
                                                        fetchCities(value);
                                                    }}
                                                    placeholder="Pilih Provinsi"
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-earth-900">
                                                    Kota/Kabupaten
                                                </label>
                                                <Select
                                                    options={cities.map((c) => ({
                                                        value: c.city_id,
                                                        label: `${c.type} ${c.city_name}`,
                                                    }))}
                                                    value={selectedCity}
                                                    onChange={(value) => {
                                                        setSelectedCity(value);
                                                        fetchDistricts(value);
                                                    }}
                                                    placeholder="Pilih Kota"
                                                    disabled={!selectedProvince}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-earth-900">
                                                    Kecamatan
                                                </label>
                                                <Select
                                                    options={districts.map((d) => ({
                                                        value: d.district_id,
                                                        label: d.district_name,
                                                    }))}
                                                    value={selectedDistrict}
                                                    onChange={(value) => {
                                                        setSelectedDistrict(value);
                                                        fetchVillages(value);
                                                    }}
                                                    placeholder="Pilih Kecamatan"
                                                    disabled={!selectedCity}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-earth-900">
                                                    Kelurahan/Desa
                                                </label>
                                                <Select
                                                    options={villages.map((v) => ({
                                                        value: v.village_id,
                                                        label: v.village_name,
                                                    }))}
                                                    value={selectedVillage}
                                                    onChange={setSelectedVillage}
                                                    placeholder="Pilih Kelurahan/Desa"
                                                    disabled={!selectedDistrict}
                                                />
                                            </div>
                                            <div>
                                                <label className="mb-2 block text-sm font-medium text-earth-900">
                                                    Kurir
                                                </label>
                                                <Select
                                                    options={[
                                                        { value: 'jne', label: 'JNE' },
                                                        { value: 'pos', label: 'POS Indonesia' },
                                                        { value: 'tiki', label: 'TIKI' },
                                                    ]}
                                                    value={courier}
                                                    onChange={(value) => setCourier(value as any)}
                                                    placeholder="Pilih Kurir"
                                                />
                                            </div>
                                            <Button
                                                onClick={calculateShipping}
                                                variant="outline"
                                                className="w-full"
                                                isLoading={loadingShipping}
                                            >
                                                Hitung Ongkir
                                            </Button>
                                            {shippingCosts.length > 0 && (
                                                <div className="space-y-2">
                                                    {shippingCosts.map((cost, index) => (
                                                        <div
                                                            key={index}
                                                            className="flex justify-between rounded-md bg-earth-50 p-3"
                                                        >
                                                            <div>
                                                                <p className="font-medium text-earth-900">
                                                                    {cost.service}
                                                                </p>
                                                                <p className="text-xs text-earth-600">
                                                                    {cost.description}
                                                                </p>
                                                            </div>
                                                            <div className="text-right">
                                                                <p className="font-bold text-earth-900">
                                                                    {formatRupiah(cost.cost)}
                                                                </p>
                                                                <p className="text-xs text-earth-600">
                                                                    {cost.etd}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card> */}
                            </div>
                        </div>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default ProductDetail;
