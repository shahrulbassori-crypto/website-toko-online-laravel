import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { Search, AlertTriangle, Package, ToggleLeft, ToggleRight, Plus, Pencil, Trash2, X, ImageIcon } from 'lucide-react';
import { formatRupiah } from '@/lib/utils';

interface Category { id: number; name: string; }
interface Product {
    id: number; name: string; slug: string; price: number; stock: number;
    is_active: boolean; image: string | null; category: Category | null;
}
interface Props {
    products: { data: Product[]; links: any[]; current_page: number; last_page: number };
    categories: Category[];
    filters: { search?: string; category?: string };
}

const SIZES_DEFAULT = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

const LOW_STOCK_THRESHOLD = 5;

interface ProductForm {
    name: string; price: string; stock: string; description: string;
    category_id: string; sizes: string[]; image: File | null;
}

const emptyForm = (): ProductForm => ({
    name: '', price: '', stock: '', description: '', category_id: '', sizes: ['M', 'L'], image: null,
});

export default function Products({ products, categories, filters }: Props) {
    const [search, setSearch] = useState(filters.search ?? '');
    const [category, setCategory] = useState(filters.category ?? '');
    const [editStock, setEditStock] = useState<Record<number, string>>({});
    const [savingStock, setSavingStock] = useState<number | null>(null);

    // CRUD modal state
    const [showModal, setShowModal] = useState(false);
    const [editingProduct, setEditingProduct] = useState<Product | null>(null);
    const [form, setForm] = useState<ProductForm>(emptyForm());
    const [imagePreview, setImagePreview] = useState<string | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const fileRef = React.useRef<HTMLInputElement>(null);

    const applyFilter = () => router.get('/admin/products', { search, category }, { preserveState: true });

    const handleStockChange = (id: number, val: string) => {
        setEditStock(p => ({ ...p, [id]: val }));
    };

    const saveStock = (product: Product) => {
        const newStock = parseInt(editStock[product.id] ?? product.stock.toString());
        if (isNaN(newStock) || newStock < 0) return;
        setSavingStock(product.id);
        router.put(`/admin/products/${product.id}/stock`, { stock: newStock, reason: 'adjustment' }, {
            preserveScroll: true,
            onFinish: () => {
                setSavingStock(null);
                const updated = { ...editStock };
                delete updated[product.id];
                setEditStock(updated);
            },
        });
    };

    const toggleActive = (product: Product) => {
        router.put(`/admin/products/${product.id}/toggle`, {}, { preserveScroll: true });
    };

    // Modal helpers
    const openCreate = () => { setEditingProduct(null); setForm(emptyForm()); setImagePreview(null); setShowModal(true); };
    const openEdit = (p: Product) => {
        setEditingProduct(p);
        setForm({ name: p.name, price: String(p.price), stock: String(p.stock), description: '', category_id: String(p.category?.id ?? ''), sizes: [], image: null });
        setImagePreview(p.image);
        setShowModal(true);
    };
    const closeModal = () => { setShowModal(false); setEditingProduct(null); setForm(emptyForm()); setImagePreview(null); };

    const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setForm(prev => ({ ...prev, image: f }));
        setImagePreview(URL.createObjectURL(f));
    };

    const toggleSize = (size: string) => {
        setForm(prev => ({
            ...prev,
            sizes: prev.sizes.includes(size) ? prev.sizes.filter(s => s !== size) : [...prev.sizes, size],
        }));
    };

    const handleSubmit = () => {
        if (!form.name || !form.price || !form.stock) return;
        setSubmitting(true);
        const fd = new FormData();
        fd.append('name', form.name);
        fd.append('price', form.price);
        fd.append('stock', form.stock);
        fd.append('description', form.description);
        fd.append('category_id', form.category_id);
        form.sizes.forEach(s => fd.append('sizes[]', s));
        if (form.image) fd.append('image', form.image);

        if (editingProduct) {
            fd.append('_method', 'PUT');
            router.post(`/admin/products/${editingProduct.id}`, fd as any, {
                onSuccess: () => { closeModal(); },
                onFinish: () => setSubmitting(false),
            });
        } else {
            router.post('/admin/products', fd as any, {
                onSuccess: () => { closeModal(); },
                onFinish: () => setSubmitting(false),
            });
        }
    };

    const handleDelete = (product: Product) => {
        if (!confirm(`Hapus produk "${product.name}"?`)) return;
        router.delete(`/admin/products/${product.id}`, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Manajemen Produk">
            {/* Stats bar + Tambah btn */}
            <div className="mb-6 flex items-start justify-between gap-4">
                <div className="grid grid-cols-3 gap-4 flex-1">
                    {[
                        { label: 'Total Produk', value: products.data.length },
                        { label: 'Stok Rendah (<5)', value: products.data.filter(p => p.stock < LOW_STOCK_THRESHOLD).length, warn: true },
                        { label: 'Non-Aktif', value: products.data.filter(p => !p.is_active).length },
                    ].map(s => (
                        <div key={s.label} className={`rounded-xl border p-4 ${s.warn && s.value > 0 ? 'border-red-200 bg-red-50' : 'border-gray-100 bg-white'}`}>
                            <p className="text-sm text-gray-500">{s.label}</p>
                            <p className={`text-2xl font-bold ${s.warn && s.value > 0 ? 'text-red-600' : 'text-gray-800'}`}>{s.value}</p>
                        </div>
                    ))}
                </div>
                <button onClick={openCreate}
                    className="flex shrink-0 items-center gap-2 rounded-lg bg-brand-teal px-4 py-2.5 text-sm font-medium text-white hover:bg-brand-teal/90">
                    <Plus className="h-4 w-4" /> Tambah Produk
                </button>
            </div>

            {/* Filter */}
            <div className="mb-4 flex flex-wrap gap-3">
                <div className="relative flex-1 min-w-[200px]">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <input value={search} onChange={e => setSearch(e.target.value)} onKeyDown={e => e.key === 'Enter' && applyFilter()}
                        placeholder="Cari produk..."
                        className="w-full rounded-lg border border-gray-200 py-2 pl-9 pr-4 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                </div>
                <select value={category} onChange={e => setCategory(e.target.value)}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none">
                    <option value="">Semua Kategori</option>
                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button onClick={applyFilter}
                    className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-medium text-white hover:bg-brand-teal/90">
                    Filter
                </button>
            </div>

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="border-b border-gray-100 bg-gray-50 text-left">
                                <th className="px-4 py-3 font-semibold text-gray-600">Produk</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Kategori</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Harga</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Stok</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Aksi</th>
                                <th className="px-4 py-3 font-semibold text-gray-600">Lainnya</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-50">
                            {products.data.map(product => {
                                const isLow = product.stock < LOW_STOCK_THRESHOLD;
                                const isDirty = editStock[product.id] !== undefined;

                                return (
                                    <tr key={product.id} className={`hover:bg-gray-50/50 ${isLow ? 'bg-red-50/30' : ''}`}>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-3">
                                                {product.image
                                                    ? <img src={product.image} alt={product.name} className="h-10 w-10 rounded-lg object-cover" />
                                                    : <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center"><Package className="h-5 w-5 text-gray-400" /></div>
                                                }
                                                <span className="font-medium text-gray-800">{product.name}</span>
                                            </div>
                                        </td>
                                        <td className="px-4 py-3 text-gray-500">{product.category?.name ?? '—'}</td>
                                        <td className="px-4 py-3 font-medium text-gray-700">{formatRupiah(product.price)}</td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-2">
                                                {isLow && <AlertTriangle className="h-4 w-4 text-red-500 shrink-0" title="Stok rendah!" />}
                                                {/* Inline stock edit */}
                                                <input
                                                    type="number" min="0"
                                                    value={editStock[product.id] ?? product.stock}
                                                    onChange={e => handleStockChange(product.id, e.target.value)}
                                                    className={`w-20 rounded-lg border px-2 py-1 text-sm text-center focus:outline-none focus:ring-1
                                                        ${isLow ? 'border-red-300 text-red-700 focus:ring-red-300' : 'border-gray-200 focus:ring-brand-teal'}`}
                                                />
                                                {isDirty && (
                                                    <button onClick={() => saveStock(product)}
                                                        disabled={savingStock === product.id}
                                                        className="rounded-md bg-brand-teal px-2 py-1 text-xs text-white hover:bg-brand-teal/90 disabled:opacity-60">
                                                        {savingStock === product.id ? '...' : 'Simpan'}
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${product.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                                {product.is_active ? 'Aktif' : 'Non-aktif'}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3">
                                            <button onClick={() => toggleActive(product)}
                                                className="text-gray-400 hover:text-brand-teal transition-colors" title="Toggle aktif">
                                                {product.is_active
                                                    ? <ToggleRight className="h-6 w-6 text-brand-teal" />
                                                    : <ToggleLeft className="h-6 w-6" />
                                                }
                                            </button>
                                        </td>
                                        <td className="px-4 py-3">
                                            <div className="flex items-center gap-1">
                                                <button onClick={() => openEdit(product)}
                                                    className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700" title="Edit">
                                                    <Pencil className="h-4 w-4" />
                                                </button>
                                                <button onClick={() => handleDelete(product)}
                                                    className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500" title="Hapus">
                                                    <Trash2 className="h-4 w-4" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                </div>

                {products.last_page > 1 && (
                    <div className="flex items-center justify-center gap-1 border-t border-gray-100 px-4 py-3">
                        {products.links.map((link, i) => (
                            <button key={i} disabled={!link.url}
                                onClick={() => link.url && router.get(link.url)}
                                className={`px-3 py-1 rounded text-sm ${link.active ? 'bg-brand-teal text-white' : 'text-gray-600 hover:bg-gray-100 disabled:opacity-40'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }} />
                        ))}
                    </div>
                )}
            </div>

            {/* CRUD Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white shadow-2xl">
                        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
                            <h2 className="font-semibold text-gray-800">{editingProduct ? 'Edit Produk' : 'Tambah Produk Baru'}</h2>
                            <button onClick={closeModal}><X className="h-5 w-5 text-gray-400 hover:text-gray-700" /></button>
                        </div>
                        <div className="p-6 space-y-4">
                            {/* Image upload */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Foto Produk</label>
                                <div onClick={() => fileRef.current?.click()}
                                    className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-6 hover:border-brand-teal hover:bg-brand-teal/5 transition-colors">
                                    {imagePreview
                                        ? <img src={imagePreview} alt="preview" className="max-h-32 rounded-lg object-cover" />
                                        : (<><ImageIcon className="mb-2 h-8 w-8 text-gray-300" /><p className="text-sm text-gray-400">Klik untuk pilih foto</p></>)
                                    }
                                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleImageFile} />
                                </div>
                            </div>
                            {/* Name */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Nama Produk *</label>
                                <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
                                    placeholder="Nama produk..."
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                            </div>
                            {/* Price & Stock */}
                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-gray-600">Harga (Rp) *</label>
                                    <input type="number" min="0" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))}
                                        placeholder="50000"
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                                </div>
                                <div>
                                    <label className="mb-1 block text-xs font-medium text-gray-600">Stok Awal *</label>
                                    <input type="number" min="0" value={form.stock} onChange={e => setForm(p => ({ ...p, stock: e.target.value }))}
                                        placeholder="10"
                                        className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                                </div>
                            </div>
                            {/* Category */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Kategori</label>
                                <select value={form.category_id} onChange={e => setForm(p => ({ ...p, category_id: e.target.value }))}
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none">
                                    <option value="">-- Pilih kategori --</option>
                                    {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                                </select>
                            </div>
                            {/* Sizes */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Ukuran Tersedia</label>
                                <div className="flex flex-wrap gap-2">
                                    {SIZES_DEFAULT.map(size => (
                                        <button key={size} type="button" onClick={() => toggleSize(size)}
                                            className={`rounded-lg border px-3 py-1 text-xs font-medium transition-colors ${form.sizes.includes(size)
                                                    ? 'border-brand-teal bg-brand-teal text-white'
                                                    : 'border-gray-200 text-gray-600 hover:border-brand-teal'
                                                }`}>{size}</button>
                                    ))}
                                </div>
                            </div>
                            {/* Description */}
                            <div>
                                <label className="mb-1 block text-xs font-medium text-gray-600">Deskripsi</label>
                                <textarea value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} rows={3}
                                    placeholder="Deskripsi produk..."
                                    className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-3 border-t border-gray-100 px-6 py-4">
                            <button onClick={closeModal} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50">Batal</button>
                            <button onClick={handleSubmit} disabled={submitting || !form.name || !form.price || !form.stock}
                                className="rounded-lg bg-brand-teal px-5 py-2 text-sm font-medium text-white hover:bg-brand-teal/90 disabled:opacity-60">
                                {submitting ? 'Menyimpan...' : editingProduct ? 'Simpan Perubahan' : 'Tambah Produk'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AdminLayout>
    );
}
