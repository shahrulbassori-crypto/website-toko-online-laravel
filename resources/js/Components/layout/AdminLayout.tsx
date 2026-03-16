import React, { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Head } from '@inertiajs/react';
import {
    LayoutDashboard,
    ShoppingBag,
    Package,
    Tag,
    Image,
    BarChart2,
    Settings,
    LogOut,
    Menu,
    X,
    ChevronRight,
} from 'lucide-react';

interface AdminLayoutProps {
    title: string;
    children: React.ReactNode;
}

const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/orders', label: 'Pesanan', icon: ShoppingBag },
    { href: '/admin/products', label: 'Produk', icon: Package },
    { href: '/admin/categories', label: 'Kategori', icon: Tag },
    { href: '/admin/banners', label: 'Banner', icon: Image },
    { href: '/admin/reports', label: 'Laporan', icon: BarChart2 },
    { href: '/admin/settings', label: 'Pengaturan', icon: Settings },
];

const AdminLayout: React.FC<AdminLayoutProps> = ({ title, children }) => {
    const { url } = usePage();
    const [sidebarOpen, setSidebarOpen] = useState(false);

    const isActive = (href: string) =>
        href === '/admin' ? url === '/admin' : url.startsWith(href);

    return (
        <>
            <Head title={`${title} — Admin`} />
            <div className="flex min-h-screen bg-gray-50">
                {/* Overlay mobile */}
                {sidebarOpen && (
                    <div
                        className="fixed inset-0 z-20 bg-black/50 lg:hidden"
                        onClick={() => setSidebarOpen(false)}
                    />
                )}

                {/* Sidebar */}
                <aside
                    className={`fixed inset-y-0 left-0 z-30 flex w-64 flex-col bg-gray-900 text-white transition-transform duration-300
                        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 lg:static lg:z-auto`}
                >
                    {/* Logo */}
                    <div className="flex h-16 items-center gap-3 border-b border-gray-700 px-6">
                        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-teal">
                            <span className="text-sm font-bold text-white">A</span>
                        </div>
                        <span className="font-heading text-lg font-bold">Admin Panel</span>
                        <button
                            className="ml-auto lg:hidden"
                            onClick={() => setSidebarOpen(false)}
                        >
                            <X className="h-5 w-5" />
                        </button>
                    </div>

                    {/* Nav */}
                    <nav className="flex-1 overflow-y-auto py-4">
                        {navItems.map(({ href, label, icon: Icon }) => (
                            <Link
                                key={href}
                                href={href}
                                onClick={() => setSidebarOpen(false)}
                                className={`flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors
                                    ${isActive(href)
                                        ? 'bg-brand-teal/20 text-brand-teal border-r-2 border-brand-teal'
                                        : 'text-gray-400 hover:bg-gray-800 hover:text-white'
                                    }`}
                            >
                                <Icon className="h-5 w-5 shrink-0" />
                                {label}
                                {isActive(href) && <ChevronRight className="ml-auto h-4 w-4" />}
                            </Link>
                        ))}
                    </nav>

                    {/* Logout */}
                    <div className="border-t border-gray-700 p-4">
                        <Link
                            href="/logout"
                            method="post"
                            as="button"
                            className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                        >
                            <LogOut className="h-4 w-4" />
                            Keluar
                        </Link>
                    </div>
                </aside>

                {/* Main */}
                <div className="flex flex-1 flex-col overflow-hidden">
                    {/* Topbar */}
                    <header className="flex h-16 items-center gap-4 border-b border-gray-200 bg-white px-6">
                        <button
                            className="lg:hidden"
                            onClick={() => setSidebarOpen(true)}
                        >
                            <Menu className="h-6 w-6 text-gray-600" />
                        </button>
                        <h1 className="font-heading text-xl font-semibold text-gray-800">{title}</h1>
                    </header>

                    {/* Content */}
                    <main className="flex-1 overflow-y-auto p-6">
                        {children}
                    </main>
                </div>
            </div>
        </>
    );
};

export default AdminLayout;
