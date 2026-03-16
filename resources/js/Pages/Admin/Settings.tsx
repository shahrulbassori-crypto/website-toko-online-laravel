import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { Save, Store, MessageCircle, MapPin, CreditCard, Share2 } from 'lucide-react';

interface Props { settings: Record<string, string>; }

const Section: React.FC<{ title: string; icon: React.ElementType; children: React.ReactNode }> = ({ title, icon: Icon, children }) => (
    <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="mb-4 flex items-center gap-2">
            <Icon className="h-5 w-5 text-brand-teal" />
            <h2 className="font-heading text-base font-semibold text-gray-800">{title}</h2>
        </div>
        {children}
    </div>
);

const Field: React.FC<{ label: string; value: string; onChange: (v: string) => void; placeholder?: string; type?: string }> = ({ label, value, onChange, placeholder, type = 'text' }) => (
    <div>
        <label className="mb-1 block text-xs font-medium text-gray-600">{label}</label>
        <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
    </div>
);

export default function Settings({ settings }: Props) {
    const [form, setForm] = useState({
        store_name: settings.store_name ?? '',
        store_whatsapp: settings.store_whatsapp ?? '',
        store_address: settings.store_address ?? '',
        store_instagram: settings.store_instagram ?? '',
        store_tiktok: settings.store_tiktok ?? '',
        midtrans_client_key: settings.midtrans_client_key ?? '',
        shipping_origin_city: settings.shipping_origin_city ?? '',
    });
    const [saved, setSaved] = useState(false);

    const set = (key: string) => (val: string) => setForm(p => ({ ...p, [key]: val }));

    const handleSave = () => {
        router.put('/admin/settings', form, {
            onSuccess: () => { setSaved(true); setTimeout(() => setSaved(false), 3000); },
        });
    };

    return (
        <AdminLayout title="Pengaturan Toko">
            <div className="max-w-2xl space-y-6">
                {/* Store Info */}
                <Section title="Informasi Toko" icon={Store}>
                    <div className="space-y-4">
                        <Field label="Nama Toko" value={form.store_name} onChange={set('store_name')} placeholder="Avif Dev" />
                        <Field label="Nomor WhatsApp (format: 628xxx)" value={form.store_whatsapp} onChange={set('store_whatsapp')} placeholder="6281234567890" />
                        <div>
                            <label className="mb-1 block text-xs font-medium text-gray-600">Alamat Toko</label>
                            <textarea value={form.store_address} onChange={e => set('store_address')(e.target.value)} rows={3} placeholder="Jl. Contoh No. 1, Kota"
                                className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                        </div>
                    </div>
                </Section>

                {/* Social Media */}
                <Section title="Media Sosial" icon={Share2}>
                    <div className="space-y-4">
                        <Field label="Username Instagram" value={form.store_instagram} onChange={set('store_instagram')} placeholder="@tokoku" />
                        <Field label="Username TikTok" value={form.store_tiktok} onChange={set('store_tiktok')} placeholder="@tokoku" />
                    </div>
                </Section>

                {/* Shipping */}
                <Section title="Konfigurasi Pengiriman" icon={MapPin}>
                    <Field label="Kota Asal Pengiriman (untuk RajaOngkir)" value={form.shipping_origin_city} onChange={set('shipping_origin_city')} placeholder="Nama kota atau ID kota" />
                    <p className="mt-2 text-xs text-gray-400">Digunakan sebagai origin saat menghitung ongkos kirim ke pelanggan.</p>
                </Section>

                {/* Payment */}
                <Section title="Payment Gateway (Midtrans)" icon={CreditCard}>
                    <Field label="Midtrans Client Key" value={form.midtrans_client_key} onChange={set('midtrans_client_key')} placeholder="SB-Mid-client-xxxx" type="password" />
                    <p className="mt-2 text-xs text-gray-400">Server Key dikelola di file .env untuk keamanan. Client Key dapat disimpan di sini.</p>
                </Section>

                {/* Save */}
                <div className="flex items-center gap-4">
                    <button onClick={handleSave}
                        className="flex items-center gap-2 rounded-lg bg-brand-teal px-6 py-2.5 text-sm font-medium text-white hover:bg-brand-teal/90 transition-colors">
                        <Save className="h-4 w-4" />
                        Simpan Pengaturan
                    </button>
                    {saved && (
                        <span className="text-sm font-medium text-green-600 animate-pulse">✓ Tersimpan!</span>
                    )}
                </div>

                <p className="text-xs text-gray-400">
                    Pengaturan menggunakan caching (15 menit) untuk performa optimal. Perubahan akan aktif segera setelah disimpan.
                </p>
            </div>
        </AdminLayout>
    );
}
