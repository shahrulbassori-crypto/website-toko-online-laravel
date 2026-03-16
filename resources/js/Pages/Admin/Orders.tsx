import React, { useState } from 'react';
import { router, useForm } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { Search, Filter, CheckSquare, MessageCircle, Truck, ChevronDown, Eye, X } from 'lucide-react';
import { formatRupiah } from '@/lib/utils';

interface OrderItem { product_name: string; product_size: string; quantity: number; unit_price: number; }
interface OrderLog { action: string; description: string; by: string; at: string; }
interface Order {
    id: number; order_number: string; customer_name: string; customer_email: string;
    customer_phone: string; total: number; payment_status: string; order_status: string;
    tracking_number: string | null; notes: string | null; shipped_at: string | null;
    created_at: string; items: OrderItem[]; logs: OrderLog[];
}
interface Props {
    orders: { data: Order[]; current_page: number; last_page: number; links: any[] };
    filters: { search?: string; status?: string; payment?: string };
}

const statusColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    processing: 'bg-blue-100 text-blue-800',
    shipped: 'bg-purple-100 text-purple-800',
    delivered: 'bg-green-100 text-green-800',
    cancelled: 'bg-red-100 text-red-800',
};
const paymentColors: Record<string, string> = {
    pending: 'bg-yellow-100 text-yellow-800',
    paid: 'bg-green-100 text-green-800',
    failed: 'bg-red-100 text-red-800',
};

export default function Orders({ orders, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [status, setStatus] = useState(filters.status ?? '');
    const [payment, setPayment] = useState(filters.payment ?? '');
    const [selected, setSelected] = useState<number[]>([]);
    const [bulkStatus, setBulkStatus] = useState('processing');
    const [detail, setDetail] = useState<Order | null>(null);
    const [resi, setResi] = useState('');
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);

    const applyFilter = () => {
        router.get('/admin/orders', { search, status, payment }, { preserveState: true });
    };

    const toggleSelect = (id: number) => {
        setSelected(p => p.includes(id) ? p.filter(x => x !== id) : [...p, id]);
    };
    const toggleAll = () => {
        setSelected(selected.length === orders.data.length ? [] : orders.data.map(o => o.id));
    };

    const handleBulkUpdate = () => {
        if (!selected.length) return;
        router.put('/admin/orders/bulk', { ids: selected, status: bulkStatus }, {
            onSuccess: () => { setSelected([]); },
        });
    };

    const openDetail = (order: Order) => {
        setDetail(order);
        setResi(order.tracking_number ?? '');
        setNotes(order.notes ?? '');
    };

    const saveOrder = () => {
        if (!detail) return;
        setSaving(true);
        router.put(`/admin/orders/${detail.id}`, { tracking_number: resi, notes }, {
            preserveScroll: true,
            onSuccess: () => { setDetail(null); },
            onFinish: () => setSaving(false),
        });
    };

    const buildWaLink = (order: Order) => {
        if (!order.customer_phone) return '#';
        const phone = order.customer_phone.replace(/[^0-9]/g, '');
        const r = resi || order.tracking_number || '-';
        const msg = encodeURIComponent(
            `Halo ${order.customer_name.split(' ')[0]}, pesanan Anda (${order.order_number}) telah dikirim.\nNo. resi: *${r}*\nTerima kasih! 🙏`
        );
        return `https://wa.me/${phone}?text=${msg}`;
    };

    return (
        <AdminLayout title="Manajemen Pesanan">
            {/* Filter Bar */}
            <div className="mb-6 flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyFilter()}
                        placeholder="Cari no. order / nama / email..."
                        className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-4 text-sm outline-none focus:border-brand-teal focus:ring-1 focus:ring-brand-teal" />
                </div>
                <select value={status} onChange={e => setStatus(e.target.value)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-teal">
                    <option value="">Semua Status</option>
                    {['pending', 'processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                        <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                    ))}
                </select>
                <select value={payment} onChange={e => setPayment(e.target.value)}
                    className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm outline-none focus:border-brand-teal">
                    <option value="">Semua Pembayaran</option>
                    <option value="paid">Paid</option>
                    <option value="pending">Pending</option>
                    <option value="failed">Failed</option>
                </select>
                <button onClick={applyFilter}
                    className="flex items-center gap-2 rounded-lg bg-brand-teal px-4 py-2 text-sm font-medium text-white hover:bg-brand-teal/90">
                    <Filter className="h-4 w-4" /> Filter
                </button>
            </div>

            {/* Bulk Action Bar */}
            {selected.length > 0 && (
                <div className="mb-4 flex items-center gap-3 rounded-lg bg-brand-teal/10 border border-brand-teal/30 px-4 py-3">
                    <CheckSquare className="h-5 w-5 text-brand-teal" />
                    <span className="text-sm font-medium text-brand-teal">{selected.length} order dipilih</span>
                    <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value)}
                        className="ml-auto rounded-lg border border-gray-200 bg-white px-3 py-1.5 text-sm">
                        {['processing', 'shipped', 'delivered', 'cancelled'].map(s => (
                            <option key={s} value={s}>{s.charAt(0).toUpperCase() + s.slice(1)}</option>
                        ))}
                    </select>
                    <button onClick={handleBulkUpdate}
                        className="rounded-lg bg-brand-teal px-4 py-1.5 text-sm font-medium text-white hover:bg-brand-teal/90">
                        Terapkan
                    </button>
                </div>
            )}

            {/* Table */}
            <div className="overflow-hidden rounded-xl bg-white shadow-sm border border-gray-100">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50 text-left">
                                <th className="px-4 py-3">
                                    <input type="checkbox" checked={selected.length === orders.data.length && orders.data.length > 0}
                                        onChange={toggleAll} className="rounded" />
                                </th>
                                <th className="px-4 py-3 font-semibold text-gray-600">No. Order</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Pelanggan</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Total</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Pembayaran</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Resi</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Tanggal</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Aksi</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {orders.data.length === 0 ? (
                                <tr><td colSpan={9} className="py-12 text-center text-gray-400">Tidak ada pesanan</td></tr>
                            ) : orders.data.map(order => (
                                <tr key={order.id} className="hover:bg-gray-50/50">
                                    <td className="px-4 py-3">
                                        <input type="checkbox" checked={selected.includes(order.id)}
                                            onChange={() => toggleSelect(order.id)} className="rounded" />
                                    </td>
                                    <td className="px-4 py-3 font-mono text-xs font-medium text-gray-700">{order.order_number}</td>
                                    <td className="px-4 py-3">
                                        <p className="font-medium text-gray-800">{order.customer_name}</p>
                                        <p className="text-xs text-gray-500">{order.customer_email}</p>
                                    </td>
                                    <td className="px-4 py-3 font-semibold text-gray-800">{formatRupiah(order.total)}</td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${paymentColors[order.payment_status] ?? 'bg-gray-100 text-gray-800'}`}>
                                            {order.payment_status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[order.order_status] ?? 'bg-gray-100 text-gray-800'}`}>
                                            {order.order_status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        {order.tracking_number
                                            ? <span className="font-mono text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded">{order.tracking_number}</span>
                                            : <span className="text-xs text-gray-400">—</span>
                                        }
                                    </td>
                                    <td className="px-4 py-3 text-xs text-gray-500">{order.created_at}</td>
                                    <td className="px-4 py-3">
                                        <button onClick={() => openDetail(order)}
                                            className="flex items-center gap-1 rounded-md bg-gray-100 px-2.5 py-1.5 text-xs font-medium text-gray-700 hover:bg-gray-200">
                                            <Eye className="h-3.5 w-3.5" /> Detail
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                {orders.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 border-t border-gray-100 px-4 py-3">
                        {orders.links.map((link, i) => (
                            <button key={i} disabled={!link.url}
                                onClick={() => link.url && router.get(link.url)}
                                className={`px-3 py-1 rounded text-sm ${link.active ? 'bg-brand-teal text-white' : 'text-gray-600 hover:bg-gray-100 disabled:opacity-40'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }} />
                        ))}
                    </div>
                )}
            </div>

            {/* Order Detail Modal */}
            {detail && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                            <h2 className="font-heading text-lg font-semibold">Detail #{detail.order_number}</h2>
                            <button onClick={() => setDetail(null)}><X className="h-5 w-5 text-gray-400 hover:text-gray-700" /></button>
                        </div>

                        <div className="p-6 space-y-6">
                            {/* Customer info */}
                            <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                    <p className="text-gray-500">Pelanggan</p>
                                    <p className="font-medium">{detail.customer_name}</p>
                                    <p className="text-gray-600">{detail.customer_email}</p>
                                    <p className="text-gray-600">{detail.customer_phone}</p>
                                </div>
                                <div>
                                    <p className="text-gray-500">Total</p>
                                    <p className="text-xl font-bold text-gray-900">{formatRupiah(detail.total)}</p>
                                    <span className={`inline-flex mt-1 rounded-full px-2 py-0.5 text-xs font-medium ${paymentColors[detail.payment_status] ?? ''}`}>
                                        {detail.payment_status}
                                    </span>
                                </div>
                            </div>

                            {/* Items */}
                            <div>
                                <p className="mb-2 text-sm font-semibold text-gray-700">Produk</p>
                                <div className="space-y-1">
                                    {detail.items.map((item, i) => (
                                        <div key={i} className="flex justify-between rounded-lg bg-gray-50 px-3 py-2 text-sm">
                                            <span>{item.product_name} — {item.product_size} × {item.quantity}</span>
                                            <span className="font-medium">{formatRupiah(item.unit_price * item.quantity)}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Input Resi */}
                            <div>
                                <label className="mb-1 block text-sm font-semibold text-gray-700">Nomor Resi</label>
                                <div className="flex gap-2">
                                    <input value={resi} onChange={e => setResi(e.target.value)}
                                        placeholder="Masukkan nomor resi..."
                                        className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                                    <a href={buildWaLink(detail)} target="_blank" rel="noopener"
                                        className="flex items-center gap-1.5 rounded-lg bg-green-500 px-3 py-2 text-sm font-medium text-white hover:bg-green-600 whitespace-nowrap">
                                        <MessageCircle className="h-4 w-4" />
                                        Kirim via WA
                                    </a>
                                </div>
                            </div>

                            {/* Notes */}
                            <div>
                                <label className="mb-1 block text-sm font-semibold text-gray-700">Catatan</label>
                                <textarea value={notes} onChange={e => setNotes(e.target.value)} rows={2}
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                            </div>

                            {/* Order Log */}
                            {detail.logs.length > 0 && (
                                <div>
                                    <p className="mb-2 text-sm font-semibold text-gray-700">Riwayat Status</p>
                                    <div className="space-y-2">
                                        {detail.logs.map((log, i) => (
                                            <div key={i} className="flex gap-3 rounded-lg bg-gray-50 px-3 py-2 text-xs">
                                                <Truck className="h-4 w-4 text-brand-teal shrink-0 mt-0.5" />
                                                <div>
                                                    <p className="text-gray-700" dangerouslySetInnerHTML={{ __html: log.description.replace(/\*\*(.*?)\*\*/g, '<b>$1</b>') }} />
                                                    <p className="text-gray-400">{log.at} oleh {log.by}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
                            <button onClick={() => setDetail(null)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">
                                Batal
                            </button>
                            <button onClick={saveOrder} disabled={saving}
                                className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-medium text-white hover:bg-brand-teal/90 disabled:opacity-60">
                                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
