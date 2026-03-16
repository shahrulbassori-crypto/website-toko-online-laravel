import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { Plus, Pencil, Trash2, ToggleLeft, ToggleRight, Tag } from 'lucide-react';

interface Category { id: number; name: string; slug: string; is_active: boolean; products_count: number; }
interface Props { categories: Category[]; }

export default function Categories({ categories }: Props) {
    const [showForm, setShowForm] = useState(false);
    const [name, setName] = useState('');
    const [editing, setEditing] = useState<Category | null>(null);
    const [editName, setEditName] = useState('');

    const handleCreate = () => {
        if (!name.trim()) return;
        router.post('/admin/categories', { name }, {
            onSuccess: () => { setName(''); setShowForm(false); },
        });
    };

    const startEdit = (cat: Category) => { setEditing(cat); setEditName(cat.name); };
    const handleEdit = () => {
        if (!editing) return;
        router.put(`/admin/categories/${editing.id}`, { name: editName }, {
            onSuccess: () => setEditing(null),
        });
    };

    const handleToggle = (cat: Category) => {
        router.put(`/admin/categories/${cat.id}`, { is_active: !cat.is_active });
    };

    const handleDelete = (cat: Category) => {
        if (!confirm(`Hapus kategori "${cat.name}"? Produk yang terkait tidak akan terhapus.`)) return;
        router.delete(`/admin/categories/${cat.id}`);
    };

    return (
        <AdminLayout title="Manajemen Kategori">
            <div className="mb-6 flex items-center justify-between">
                <p className="text-sm text-gray-500">{categories.length} kategori</p>
                <button onClick={() => setShowForm(p => !p)}
                    className="flex items-center gap-2 rounded-lg bg-brand-teal px-4 py-2 text-sm font-medium text-white hover:bg-brand-teal/90">
                    <Plus className="h-4 w-4" /> Tambah Kategori
                </button>
            </div>

            {/* Add Form */}
            {showForm && (
                <div className="mb-6 rounded-xl border border-brand-teal/30 bg-brand-teal/5 p-4">
                    <p className="mb-3 text-sm font-semibold text-gray-700">Kategori Baru</p>
                    <div className="flex gap-3">
                        <input value={name} onChange={e => setName(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleCreate()}
                            placeholder="Nama kategori..."
                            className="flex-1 rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                        <button onClick={handleCreate} className="rounded-lg bg-brand-teal px-4 py-2 text-sm font-medium text-white hover:bg-brand-teal/90">Simpan</button>
                        <button onClick={() => setShowForm(false)} className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 hover:bg-gray-50">Batal</button>
                    </div>
                </div>
            )}

            {/* Table */}
            <div className="overflow-hidden rounded-xl border border-gray-100 bg-white shadow-sm">
                <table className="w-full text-sm">
                    <thead>
                        <tr className="border-b border-gray-100 bg-gray-50 text-left">
                            <th className="px-4 py-3 font-semibold text-gray-600">Kategori</th>
                            <th className="px-4 py-3 font-semibold text-gray-600">Slug</th>
                            <th className="px-4 py-3 font-semibold text-gray-600">Produk</th>
                            <th className="px-4 py-3 font-semibold text-gray-600">Status</th>
                            <th className="px-4 py-3 font-semibold text-gray-600">Aksi</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                        {categories.length === 0 && (
                            <tr><td colSpan={5} className="py-10 text-center text-gray-400">Belum ada kategori</td></tr>
                        )}
                        {categories.map(cat => (
                            <tr key={cat.id} className="hover:bg-gray-50/50">
                                <td className="px-4 py-3">
                                    {editing?.id === cat.id ? (
                                        <div className="flex gap-2">
                                            <input value={editName} onChange={e => setEditName(e.target.value)}
                                                onKeyDown={e => e.key === 'Enter' && handleEdit()}
                                                className="rounded-lg border border-gray-200 px-2 py-1 text-sm focus:border-brand-teal focus:outline-none" />
                                            <button onClick={handleEdit} className="rounded bg-brand-teal px-2 py-1 text-xs text-white">Simpan</button>
                                            <button onClick={() => setEditing(null)} className="rounded border border-gray-200 px-2 py-1 text-xs">Batal</button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            <Tag className="h-4 w-4 text-gray-400" />
                                            <span className="font-medium text-gray-800">{cat.name}</span>
                                        </div>
                                    )}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-gray-500">{cat.slug}</td>
                                <td className="px-4 py-3 text-gray-600">{cat.products_count}</td>
                                <td className="px-4 py-3">
                                    <span className={`inline-flex rounded-full px-2 py-0.5 text-xs font-medium ${cat.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                                        {cat.is_active ? 'Aktif' : 'Non-aktif'}
                                    </span>
                                </td>
                                <td className="px-4 py-3">
                                    <div className="flex items-center gap-2">
                                        <button onClick={() => startEdit(cat)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700" title="Edit">
                                            <Pencil className="h-4 w-4" />
                                        </button>
                                        <button onClick={() => handleToggle(cat)} className="rounded-md p-1.5 text-gray-400 hover:bg-gray-100 hover:text-brand-teal" title="Toggle aktif">
                                            {cat.is_active ? <ToggleRight className="h-5 w-5 text-brand-teal" /> : <ToggleLeft className="h-5 w-5" />}
                                        </button>
                                        <button onClick={() => handleDelete(cat)} className="rounded-md p-1.5 text-gray-400 hover:bg-red-50 hover:text-red-500" title="Hapus">
                                            <Trash2 className="h-4 w-4" />
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </AdminLayout>
    );
}
