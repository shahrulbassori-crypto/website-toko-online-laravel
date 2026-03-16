import React, { useRef, useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { Upload, Trash2, ToggleLeft, ToggleRight, ImageIcon } from 'lucide-react';

interface Banner { id: number; title: string; image: string; link_url: string | null; is_active: boolean; sort_order: number; }
interface Props { banners: Banner[]; }

export default function Banners({ banners }: Props) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [title, setTitle] = useState('');
    const [linkUrl, setLinkUrl] = useState('');
    const [preview, setPreview] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [uploading, setUploading] = useState(false);

    const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (!f) return;
        setFile(f);
        setPreview(URL.createObjectURL(f));
    };

    const handleUpload = () => {
        if (!title || !file) return;
        setUploading(true);
        const fd = new FormData();
        fd.append('title', title);
        fd.append('image', file);
        if (linkUrl) fd.append('link_url', linkUrl);
        router.post('/admin/banners', fd as any, {
            onSuccess: () => { setTitle(''); setLinkUrl(''); setFile(null); setPreview(null); },
            onFinish: () => setUploading(false),
        });
    };

    const handleDelete = (id: number) => {
        if (!confirm('Hapus banner ini?')) return;
        router.delete(`/admin/banners/${id}`);
    };

    const handleToggle = (banner: Banner) => {
        router.put(`/admin/banners/${banner.id}/toggle`, {}, { preserveScroll: true });
    };

    return (
        <AdminLayout title="Banner Manager">
            {/* Upload Form */}
            <div className="mb-8 rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                <h2 className="mb-4 text-sm font-semibold text-gray-700">Upload Banner Baru</h2>
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Judul Banner *</label>
                        <input value={title} onChange={e => setTitle(e.target.value)}
                            placeholder="Promo Ramadan 2024..."
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                    </div>
                    <div>
                        <label className="mb-1 block text-xs font-medium text-gray-600">Link URL (opsional)</label>
                        <input value={linkUrl} onChange={e => setLinkUrl(e.target.value)}
                            placeholder="https://..."
                            className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:border-brand-teal focus:outline-none focus:ring-1 focus:ring-brand-teal" />
                    </div>
                </div>

                {/* Drop zone */}
                <div
                    onClick={() => fileRef.current?.click()}
                    className="mt-4 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-8 hover:border-brand-teal hover:bg-brand-teal/5 transition-colors"
                >
                    {preview
                        ? <img src={preview} alt="preview" className="max-h-40 rounded-lg object-cover" />
                        : (<>
                            <Upload className="mb-2 h-8 w-8 text-gray-300" />
                            <p className="text-sm text-gray-500">Klik untuk pilih gambar banner</p>
                            <p className="text-xs text-gray-400">JPG, PNG, WebP — maks. 3MB</p>
                        </>)
                    }
                    <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
                </div>

                <button onClick={handleUpload} disabled={uploading || !title || !file}
                    className="mt-4 flex items-center gap-2 rounded-lg bg-brand-teal px-5 py-2.5 text-sm font-medium text-white hover:bg-brand-teal/90 disabled:opacity-60">
                    <Upload className="h-4 w-4" />
                    {uploading ? 'Mengupload...' : 'Upload Banner'}
                </button>
            </div>

            {/* Banner List */}
            <h2 className="mb-3 text-sm font-semibold text-gray-700">Banner Aktif ({banners.length})</h2>
            {banners.length === 0 ? (
                <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-gray-200 py-16 text-gray-400">
                    <ImageIcon className="mb-2 h-10 w-10" />
                    <p>Belum ada banner</p>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {banners.map(banner => (
                        <div key={banner.id} className={`overflow-hidden rounded-xl border shadow-sm transition ${banner.is_active ? 'border-gray-100 bg-white' : 'border-gray-200 bg-gray-50 opacity-60'}`}>
                            <img src={banner.image} alt={banner.title} className="h-40 w-full object-cover" />
                            <div className="p-4">
                                <p className="font-medium text-gray-800 truncate">{banner.title}</p>
                                {banner.link_url && <p className="text-xs text-gray-400 truncate">{banner.link_url}</p>}
                                <div className="mt-3 flex items-center gap-2">
                                    <button onClick={() => handleToggle(banner)}
                                        className="flex items-center gap-1 rounded-md border border-gray-200 px-2.5 py-1.5 text-xs font-medium hover:bg-gray-50">
                                        {banner.is_active ? <ToggleRight className="h-4 w-4 text-brand-teal" /> : <ToggleLeft className="h-4 w-4" />}
                                        {banner.is_active ? 'Aktif' : 'Non-aktif'}
                                    </button>
                                    <button onClick={() => handleDelete(banner.id)}
                                        className="ml-auto flex items-center gap-1 rounded-md border border-red-100 px-2.5 py-1.5 text-xs font-medium text-red-500 hover:bg-red-50">
                                        <Trash2 className="h-3.5 w-3.5" /> Hapus
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
