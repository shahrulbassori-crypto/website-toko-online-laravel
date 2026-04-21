import React, { useState, useEffect } from 'react';
import { Head, router } from '@inertiajs/react';
import { useCartStore } from '@/stores/useCartStore';
import { Navbar } from '@/Components/layout/Navbar';
import { Footer } from '@/Components/layout/Footer';
import { Button } from '@/Components/ui/Button';
import { Select } from '@/Components/ui/Select';
import { Loader2, Package, Truck, MapPin } from 'lucide-react';
import axios from 'axios';

interface Province {
    province_id: string;
    province: string;
}

interface City {
    city_id: string;
    type: string;
    city_name: string;
    postal_code: string;
}

interface District {
    district_id: string;
    district_name: string;
}

interface Village {
    village_id: string;
    village_name: string;
}

interface ShippingCost {
    courier_code: string;
    courier_name: string;
    service: string;
    description: string;
    cost: number;
    etd: string;
}

interface CheckoutProps {
    provinces: Province[];
}

const Checkout: React.FC<CheckoutProps> = ({ provinces: initialProvinces }) => {
    const {
        items,
        selectionInitialized,
        initializeSelection,
        selectedItems,
        selectedTotalPrice,
        clearSelectedItems,
    } = useCartStore();
    const [loading, setLoading] = useState(false);
    const [loadingShipping, setLoadingShipping] = useState(false);
    const selectedProducts = selectionInitialized ? selectedItems() : items;

    // Form states
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [postalCode, setPostalCode] = useState('');

    // Shipping states
    const [provinces, setProvinces] = useState<Province[]>(initialProvinces || []);
    const [cities, setCities] = useState<City[]>([]);
    const [districts, setDistricts] = useState<District[]>([]);
    const [villages, setVillages] = useState<Village[]>([]);
    const [shippingCosts, setShippingCosts] = useState<ShippingCost[]>([]);

    const [selectedProvince, setSelectedProvince] = useState('');
    const [selectedCity, setSelectedCity] = useState('');
    const [selectedDistrict, setSelectedDistrict] = useState('');
    const [selectedVillage, setSelectedVillage] = useState('');
    const [selectedShipping, setSelectedShipping] = useState<ShippingCost | null>(null);

    useEffect(() => {
        initializeSelection();
    }, [initializeSelection]);

    // Load provinces if not provided from server
    useEffect(() => {
        if (!initialProvinces || initialProvinces.length === 0) {
            loadProvinces();
        }
    }, []);

    const loadProvinces = async () => {
        try {
            const response = await axios.get('/api/shipping/provinces');
            if (response.data.success) {
                setProvinces(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load provinces:', error);
        }
    };

    // Load cities when province changes
    useEffect(() => {
        if (selectedProvince) {
            loadCities(parseInt(selectedProvince));
            setCities([]);
            setDistricts([]);
            setVillages([]);
            setShippingCosts([]);
            setSelectedCity('');
            setSelectedDistrict('');
            setSelectedVillage('');
            setSelectedShipping(null);
        }
    }, [selectedProvince]);

    const loadCities = async (provinceId: number) => {
        try {
            const response = await axios.get('/api/shipping/cities', {
                params: { province_id: provinceId },
            });
            if (response.data.success) {
                setCities(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load cities:', error);
        }
    };

    // Load districts when city changes
    useEffect(() => {
        if (selectedCity) {
            loadDistricts(parseInt(selectedCity));
            setDistricts([]);
            setVillages([]);
            setShippingCosts([]);
            setSelectedDistrict('');
            setSelectedVillage('');
            setSelectedShipping(null);
        }
    }, [selectedCity]);

    const loadDistricts = async (cityId: number) => {
        try {
            const response = await axios.get('/api/shipping/districts', {
                params: { city_id: cityId },
            });
            if (response.data.success) {
                setDistricts(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load districts:', error);
        }
    };

    // Load villages when district changes
    useEffect(() => {
        if (selectedDistrict) {
            loadVillages(parseInt(selectedDistrict));
            setVillages([]);
            setShippingCosts([]);
            setSelectedVillage('');
            setSelectedShipping(null);
        }
    }, [selectedDistrict]);

    const loadVillages = async (districtId: number) => {
        try {
            const response = await axios.get('/api/shipping/villages', {
                params: { district_id: districtId },
            });
            if (response.data.success) {
                setVillages(response.data.data);
            }
        } catch (error) {
            console.error('Failed to load villages:', error);
        }
    };

    // Calculate shipping cost when village is selected
    useEffect(() => {
        if (selectedVillage) {
            calculateShippingCost(parseInt(selectedVillage));
        }
    }, [selectedVillage]);

    const calculateShippingCost = async (villageId: number) => {
        setLoadingShipping(true);
        setShippingCosts([]);
        setSelectedShipping(null);

        try {
            // Calculate total weight (assuming 500g per item, adjust based on your products)
            const totalWeight = selectedProducts.reduce((acc, item) => acc + (item.quantity * 500), 0);

            const response = await axios.post('/api/shipping/cost', {
                destination: villageId,  // Now using village_id
                weight: totalWeight,
                courier: 'all', // Get all available couriers
            });

            if (response.data.success) {
                setShippingCosts(response.data.data);
            }
        } catch (error) {
            console.error('Failed to calculate shipping cost:', error);
        } finally {
            setLoadingShipping(false);
        }
    };

    const handleCheckout = async (e: React.FormEvent) => {
        e.preventDefault();

        if (selectedProducts.length === 0) {
            alert('Anda belum memilih produk untuk checkout');
            return;
        }

        if (!selectedShipping) {
            alert('Silakan pilih metode pengiriman');
            return;
        }

        setLoading(true);

        try {
            const shippingCost = selectedShipping.cost;

            // NOTE: harga tidak dikirim ke server — BE akan ambil harga dari DB (security)
            const orderData = {
                items: selectedProducts.map((item) => ({
                    id: item.id,
                    selectedSize: item.selectedSize,
                    quantity: item.quantity,
                })),
                customer_details: {
                    first_name: firstName,
                    last_name: lastName,
                    email: email,
                    phone: phone,
                    billing_address: {
                        address: address,
                        city: cities.find(c => c.city_id === selectedCity)?.city_name || '',
                        postal_code: postalCode,
                    },
                },
                shipping_cost: shippingCost,
            };

            const response = await axios.post('/api/orders', orderData);

            if (response.data.snap_token) {
                // @ts-ignore - Midtrans Snap is loaded externally
                window.snap.pay(response.data.snap_token, {
                    onSuccess: function (result: any) {
                        clearSelectedItems();
                        router.visit(`/checkout/result?order_id=${response.data.order_id}&status_code=200`);
                    },
                    onPending: function (result: any) {
                        clearSelectedItems();
                        router.visit(`/checkout/result?order_id=${response.data.order_id}&status_code=201`);
                    },
                    onError: function (result: any) {
                        router.visit(`/checkout/result?order_id=${response.data.order_id}&status_code=500`);
                    },
                    onClose: function () {
                        setLoading(false);
                    },
                });
            }
        } catch (error) {
            console.error('Checkout failed:', error);
            alert('Terjadi kesalahan saat checkout. Silakan coba lagi.');
            setLoading(false);
        }
    };

    const subtotal = selectionInitialized
        ? selectedTotalPrice()
        : items.reduce((total, item) => total + (item.price * item.quantity), 0);
    const shippingCost = selectedShipping?.cost || 0;
    const total = subtotal + shippingCost;

    if (selectedProducts.length === 0) {
        return (
            <>
                <Head title="Checkout - Toko Online" />
                <div className="flex min-h-screen flex-col">
                    <Navbar />
                    <main className="flex-1 bg-earth-50 py-12">
                        <div className="container mx-auto px-4 md:px-6">
                            <div className="mx-auto max-w-2xl text-center">
                                <Package className="mx-auto mb-6 h-24 w-24 text-earth-300" />
                                <h1 className="mb-4 font-heading text-3xl font-bold text-earth-900">
                                    Belum Ada Produk Terpilih
                                </h1>
                                <p className="mb-6 text-earth-600">
                                    Pilih produk dari keranjang terlebih dahulu sebelum melanjutkan checkout.
                                </p>
                                <Button
                                    variant="primary"
                                    onClick={() => router.visit('/cart')}
                                >
                                    Kembali ke Keranjang
                                </Button>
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
            <Head title="Checkout - Toko Online" />
            <div className="flex min-h-screen flex-col">
                <Navbar />

                <main className="flex-1 bg-earth-50 py-12">
                    <div className="container mx-auto px-4 md:px-6">
                        <h1 className="mb-8 font-heading text-3xl font-bold text-earth-900 md:text-4xl">
                            Checkout
                        </h1>

                        <form onSubmit={handleCheckout} className="grid gap-8 lg:grid-cols-3">
                            {/* Left Column - Forms */}
                            <div className="lg:col-span-2 space-y-6">
                                {/* Customer Information */}
                                <div className="rounded-lg bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-xl font-semibold text-earth-900">
                                        Informasi Pembeli
                                    </h2>
                                    <div className="grid gap-4 md:grid-cols-2">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Nama Depan *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Nama Belakang *
                                            </label>
                                            <input
                                                type="text"
                                                required
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Email *
                                            </label>
                                            <input
                                                type="email"
                                                required
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Nomor Telepon *
                                            </label>
                                            <input
                                                type="tel"
                                                required
                                                value={phone}
                                                onChange={(e) => setPhone(e.target.value)}
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Shipping Address */}
                                <div className="rounded-lg bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-earth-900">
                                        <MapPin className="h-5 w-5" />
                                        Alamat Pengiriman
                                    </h2>
                                    <div className="space-y-4">
                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Provinsi *
                                            </label>
                                            <Select
                                                options={provinces.map((p) => ({
                                                    value: p.province_id,
                                                    label: p.province,
                                                }))}
                                                value={selectedProvince}
                                                onChange={setSelectedProvince}
                                                placeholder="Pilih Provinsi"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Kota/Kabupaten *
                                            </label>
                                            <Select
                                                options={cities.map((c) => ({
                                                    value: c.city_id,
                                                    label: `${c.type} ${c.city_name}`,
                                                }))}
                                                value={selectedCity}
                                                onChange={setSelectedCity}
                                                placeholder="Pilih Kota/Kabupaten"
                                                disabled={!selectedProvince || cities.length === 0}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Kecamatan *
                                            </label>
                                            <Select
                                                options={districts.map((d) => ({
                                                    value: d.district_id,
                                                    label: d.district_name,
                                                }))}
                                                value={selectedDistrict}
                                                onChange={setSelectedDistrict}
                                                placeholder="Pilih Kecamatan"
                                                disabled={!selectedCity || districts.length === 0}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Kelurahan/Desa *
                                            </label>
                                            <Select
                                                options={villages.map((v) => ({
                                                    value: v.village_id,
                                                    label: v.village_name,
                                                }))}
                                                value={selectedVillage}
                                                onChange={setSelectedVillage}
                                                placeholder="Pilih Kelurahan/Desa"
                                                disabled={!selectedDistrict || villages.length === 0}
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Alamat Lengkap *
                                            </label>
                                            <textarea
                                                required
                                                rows={3}
                                                value={address}
                                                onChange={(e) => setAddress(e.target.value)}
                                                placeholder="Nama jalan, nomor rumah, RT/RW, dll"
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>

                                        <div>
                                            <label className="mb-2 block text-sm font-medium text-earth-700">
                                                Kode Pos
                                            </label>
                                            <input
                                                type="text"
                                                value={postalCode}
                                                onChange={(e) => setPostalCode(e.target.value)}
                                                className="w-full rounded-md border border-earth-300 px-4 py-2 focus:border-earth-500 focus:outline-none focus:ring-2 focus:ring-earth-200"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Shipping Method */}
                                {selectedVillage && (
                                    <div className="rounded-lg bg-white p-6 shadow-sm">
                                        <h2 className="mb-4 flex items-center gap-2 text-xl font-semibold text-earth-900">
                                            <Truck className="h-5 w-5" />
                                            Metode Pengiriman
                                        </h2>

                                        {loadingShipping ? (
                                            <div className="flex items-center justify-center py-8">
                                                <Loader2 className="h-8 w-8 animate-spin text-earth-500" />
                                                <span className="ml-3 text-earth-600">
                                                    Menghitung ongkos kirim...
                                                </span>
                                            </div>
                                        ) : shippingCosts.length > 0 ? (
                                            <div className="space-y-3">
                                                {shippingCosts.map((shipping, index) => (
                                                    <label
                                                        key={index}
                                                        className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 transition-all ${selectedShipping === shipping
                                                            ? 'border-earth-500 bg-earth-50'
                                                            : 'border-earth-200 hover:border-earth-300'
                                                            }`}
                                                    >
                                                        <input
                                                            type="radio"
                                                            name="shipping"
                                                            checked={selectedShipping === shipping}
                                                            onChange={() => setSelectedShipping(shipping)}
                                                            className="mt-1"
                                                        />
                                                        <div className="flex-1">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <p className="font-semibold text-earth-900">
                                                                        {shipping.courier_name} - {shipping.service}
                                                                    </p>
                                                                    <p className="text-sm text-earth-600">
                                                                        {shipping.description}
                                                                    </p>
                                                                    <p className="text-sm text-earth-500">
                                                                        Estimasi: {shipping.etd} hari
                                                                    </p>
                                                                </div>
                                                                <p className="text-lg font-bold text-earth-900">
                                                                    Rp {shipping.cost.toLocaleString('id-ID')}
                                                                </p>
                                                            </div>
                                                        </div>
                                                    </label>
                                                ))}
                                            </div>
                                        ) : (
                                            <p className="text-center text-earth-600">
                                                Pilih kelurahan untuk melihat ongkos kirim
                                            </p>
                                        )}
                                    </div>
                                )}
                            </div>

                            {/* Right Column - Order Summary */}
                            <div className="lg:col-span-1">
                                <div className="sticky top-4 rounded-lg bg-white p-6 shadow-sm">
                                    <h2 className="mb-4 text-xl font-semibold text-earth-900">
                                        Ringkasan Pesanan
                                    </h2>

                                    <div className="mb-4 space-y-3 border-b border-earth-200 pb-4">
                                        {selectedProducts.map((item) => (
                                            <div key={`${item.id}-${item.selectedSize}`} className="flex gap-3">
                                                <img
                                                    src={item.image || '/placeholder.png'}
                                                    alt={item.name}
                                                    className="h-16 w-16 rounded-md object-cover"
                                                />
                                                <div className="flex-1">
                                                    <p className="font-medium text-earth-900">{item.name}</p>
                                                    <p className="text-sm text-earth-600">
                                                        Size: {item.selectedSize} × {item.quantity}
                                                    </p>
                                                    <p className="text-sm font-semibold text-earth-900">
                                                        Rp {(item.price * item.quantity).toLocaleString('id-ID')}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="space-y-2 border-b border-earth-200 pb-4">
                                        <div className="flex justify-between text-earth-700">
                                            <span>Subtotal</span>
                                            <span>Rp {subtotal.toLocaleString('id-ID')}</span>
                                        </div>
                                        <div className="flex justify-between text-earth-700">
                                            <span>Ongkos Kirim</span>
                                            <span>
                                                {selectedShipping
                                                    ? `Rp ${shippingCost.toLocaleString('id-ID')}`
                                                    : '-'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="mb-6 mt-4 flex justify-between text-lg font-bold text-earth-900">
                                        <span>Total</span>
                                        <span>Rp {total.toLocaleString('id-ID')}</span>
                                    </div>

                                    <Button
                                        type="submit"
                                        variant="primary"
                                        size="lg"
                                        className="w-full"
                                        disabled={loading || !selectedShipping}
                                    >
                                        {loading ? (
                                            <>
                                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            'Bayar Sekarang'
                                        )}
                                    </Button>
                                </div>
                            </div>
                        </form>
                    </div>
                </main>

                <Footer />
            </div>
        </>
    );
};

export default Checkout;
