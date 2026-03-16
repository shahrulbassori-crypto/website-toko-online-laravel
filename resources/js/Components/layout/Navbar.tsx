import React from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ShoppingCart, Menu, X, User, LogOut } from 'lucide-react';
import { useCartStore } from '@/stores/useCartStore';
import { PageProps } from '@/types';

export const Navbar: React.FC = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = React.useState(false);
    const { auth } = usePage<PageProps>().props;
    const totalItems = useCartStore((state) => state.totalItems());

    return (
        <nav className="sticky top-0 z-50 border-b border-earth-200 bg-white/90 backdrop-blur-md">
            <div className="container mx-auto flex items-center justify-between px-4 py-4 md:px-6">
                {/* Logo */}
                <Link href="/" className="text-2xl font-heading font-bold text-earth-900">
                    Avif Dev
                </Link>

                {/* Desktop Navigation */}
                <div className="hidden items-center gap-8 md:flex">
                    <Link
                        href="/"
                        className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                    >
                        Home
                    </Link>
                    <Link
                        href="/catalog"
                        className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                    >
                        Katalog
                    </Link>
                    {auth.user && (
                        <Link
                            href="/admin"
                            className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                        >
                            Dashboard
                        </Link>
                    )}
                </div>

                {/* Desktop Actions */}
                <div className="hidden items-center gap-4 md:flex">
                    {auth.user ? (
                        <>
                            <span className="text-sm text-earth-600">{auth.user.name}</span>
                            <Link
                                href="/logout"
                                method="post"
                                as="button"
                                className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                            >
                                <LogOut className="h-5 w-5" />
                            </Link>
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                        >
                            <User className="h-5 w-5" />
                        </Link>
                    )}
                    <Link href="/cart" className="relative">
                        <ShoppingCart className="h-6 w-6 text-earth-600 transition hover:text-earth-900" />
                        {totalItems > 0 && (
                            <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-coral text-xs font-bold text-white">
                                {totalItems}
                            </span>
                        )}
                    </Link>
                </div>

                {/* Mobile Menu Button */}
                <button
                    className="md:hidden"
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                    aria-label="Toggle menu"
                >
                    {mobileMenuOpen ? (
                        <X className="h-6 w-6 text-earth-900" />
                    ) : (
                        <Menu className="h-6 w-6 text-earth-900" />
                    )}
                </button>
            </div>

            {/* Mobile Menu */}
            {mobileMenuOpen && (
                <div className="border-t border-earth-200 bg-white px-4 py-6 md:hidden">
                    <div className="flex flex-col gap-4">
                        <Link
                            href="/"
                            className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            Home
                        </Link>
                        <Link
                            href="/catalog"
                            className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                            onClick={() => setMobileMenuOpen(false)}
                        >
                            Katalog
                        </Link>
                        {auth.user && (
                            <Link
                                href="/admin"
                                className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                Dashboard
                            </Link>
                        )}
                        <div className="flex items-center gap-4 border-t border-earth-200 pt-4">
                            {auth.user ? (
                                <>
                                    <span className="text-sm text-earth-600">{auth.user.name}</span>
                                    <Link
                                        href="/logout"
                                        method="post"
                                        as="button"
                                        className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                                        onClick={() => setMobileMenuOpen(false)}
                                    >
                                        Logout
                                    </Link>
                                </>
                            ) : (
                                <Link
                                    href="/login"
                                    className="text-sm font-medium text-earth-600 transition hover:text-earth-900"
                                    onClick={() => setMobileMenuOpen(false)}
                                >
                                    Login
                                </Link>
                            )}
                            <Link
                                href="/cart"
                                className="relative ml-auto"
                                onClick={() => setMobileMenuOpen(false)}
                            >
                                <ShoppingCart className="h-6 w-6 text-earth-600" />
                                {totalItems > 0 && (
                                    <span className="absolute -right-2 -top-2 flex h-5 w-5 items-center justify-center rounded-full bg-brand-coral text-xs font-bold text-white">
                                        {totalItems}
                                    </span>
                                )}
                            </Link>
                        </div>
                    </div>
                </div>
            )}
        </nav>
    );
};
