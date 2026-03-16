import React from 'react';
import { Link } from '@inertiajs/react';

export const Footer: React.FC = () => {
    return (
        <footer className="border-t border-earth-200 bg-white py-12 md:py-16">
            <div className="container mx-auto px-4 md:px-6">
                <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-4">
                    <div className="space-y-4">
                        <h3 className="text-lg font-heading font-bold text-earth-900">Avif Dev</h3>
                        <p className="text-sm text-earth-500 leading-relaxed">
                            Menghadirkan kenyamanan dalam kesantunan. Fashion muslim lokal yang mengedepankan kualitas dan estetika modern.
                        </p>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-earth-900">Belanja</h4>
                        <ul className="space-y-2 text-sm text-earth-500">
                            <li><Link href="/catalog?category=gamis" className="hover:text-earth-900">Gamis</Link></li>
                            <li><Link href="/catalog?category=koko" className="hover:text-earth-900">Koko</Link></li>
                            <li><Link href="/catalog?category=tunik" className="hover:text-earth-900">Tunik</Link></li>
                            <li><Link href="/catalog?category=hijab" className="hover:text-earth-900">Hijab</Link></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-earth-900">Bantuan</h4>
                        <ul className="space-y-2 text-sm text-earth-500">
                            <li><a href="#" className="hover:text-earth-900">Konfirmasi Pembayaran</a></li>
                            <li><a href="#" className="hover:text-earth-900">Panduan Ukuran</a></li>
                            <li><a href="#" className="hover:text-earth-900">Pengiriman</a></li>
                            <li><a href="#" className="hover:text-earth-900">Hubungi Kami</a></li>
                        </ul>
                    </div>
                    <div className="space-y-4">
                        <h4 className="text-sm font-bold uppercase tracking-wider text-earth-900">Newsletter</h4>
                        <div className="flex gap-2">
                            <input type="email" placeholder="Email Anda" className="w-full rounded-md border border-earth-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-earth-900" />
                            <button className="bg-earth-900 text-white px-4 py-2 rounded-md text-sm">Join</button>
                        </div>
                    </div>
                </div>
                <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-earth-100 pt-8 text-center text-xs text-earth-400 md:flex-row">
                    <p>&copy; {new Date().getFullYear()} Avif Dev. All rights reserved.</p>
                    <div className="flex gap-4">
                        <span>Instagram</span>
                        <span>Twitter</span>
                        <span>Facebook</span>
                    </div>
                </div>
            </div>
        </footer>
    );
};
