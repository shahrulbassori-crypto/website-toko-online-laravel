import React from 'react';
import { Link } from '@inertiajs/react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';
import {
    DollarSign, ShoppingBag, Users, TrendingUp, ArrowRight
} from 'lucide-react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { formatRupiah } from '@/lib/utils';

interface AdminProps {
    stats: {
        totalRevenue: number;
        totalOrders: number;
        totalUsers: number;
        conversionRate: number;
    };
    salesData: Array<{ name: string; sales: number }>;
    recentOrders: Array<{
        order_number: string;
        customer_name: string;
        email: string;
        amount: number;
        status: string;
    }>;
}

const statusColors: Record<string, string> = {
    paid: 'bg-green-100 text-green-700',
    pending: 'bg-yellow-100 text-yellow-700',
    failed: 'bg-red-100 text-red-700',
};

const Admin: React.FC<AdminProps> = ({ stats, salesData, recentOrders }) => {
    const kpiCards = [
        { title: 'Total Revenue', value: formatRupiah(stats.totalRevenue), icon: DollarSign, color: 'bg-brand-teal' },
        { title: 'Total Pesanan', value: stats.totalOrders.toString(), icon: ShoppingBag, color: 'bg-brand-coral' },
        { title: 'Total Pengguna', value: stats.totalUsers.toString(), icon: Users, color: 'bg-brand-mustard' },
        { title: 'Conversion Rate', value: `${stats.conversionRate}%`, icon: TrendingUp, color: 'bg-brand-plum' },
    ];

    return (
        <AdminLayout title="Dashboard">
            {/* KPI Cards */}
            <div className="mb-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {kpiCards.map((kpi) => (
                    <div key={kpi.title} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-500">{kpi.title}</p>
                                <p className="mt-2 text-2xl font-bold text-gray-800">{kpi.value}</p>
                            </div>
                            <div className={`rounded-full p-3 ${kpi.color}`}>
                                <kpi.icon className="h-6 w-6 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Sales Chart */}
                <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-heading text-base font-semibold text-gray-800">Revenue 6 Bulan</h2>
                        <Link href="/admin/reports" className="flex items-center gap-1 text-xs text-brand-teal hover:underline">
                            Lihat detail <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>
                    <ResponsiveContainer width="100%" height={280}>
                        <BarChart data={salesData}>
                            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                            <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                            <YAxis tick={{ fontSize: 11 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                            <Tooltip
                                formatter={(value) => formatRupiah(value as number)}
                                contentStyle={{ borderRadius: 8, border: '1px solid #e5e7eb' }}
                            />
                            <Bar dataKey="sales" fill="#14B8A6" radius={[6, 6, 0, 0]} />
                        </BarChart>
                    </ResponsiveContainer>
                </div>

                {/* Recent Orders */}
                <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <div className="mb-4 flex items-center justify-between">
                        <h2 className="font-heading text-base font-semibold text-gray-800">Pesanan Terbaru</h2>
                        <Link href="/admin/orders" className="flex items-center gap-1 text-xs text-brand-teal hover:underline">
                            Lihat semua <ArrowRight className="h-3 w-3" />
                        </Link>
                    </div>
                    <div className="space-y-3">
                        {recentOrders.length > 0 ? (
                            recentOrders.map((order, index) => (
                                <div key={index} className="flex items-center justify-between rounded-lg border border-gray-50 bg-gray-50 px-3 py-2.5">
                                    <div>
                                        <p className="text-sm font-medium text-gray-800">{order.customer_name}</p>
                                        <p className="text-xs text-gray-500">{order.order_number}</p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${statusColors[order.status] ?? 'bg-gray-100 text-gray-600'}`}>
                                            {order.status}
                                        </span>
                                        <p className="text-sm font-bold text-gray-800">
                                            {formatRupiah(order.amount)}
                                        </p>
                                    </div>
                                </div>
                            ))
                        ) : (
                            <p className="py-8 text-center text-sm text-gray-400">Belum ada pesanan</p>
                        )}
                    </div>
                </div>
            </div>
        </AdminLayout>
    );
};

export default Admin;
