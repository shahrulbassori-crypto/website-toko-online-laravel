import React, { useState } from 'react';
import { router } from '@inertiajs/react';
import AdminLayout from '@/Components/layout/AdminLayout';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { Download, TrendingUp, ShoppingBag, DollarSign } from 'lucide-react';
import { formatRupiah } from '@/lib/utils';

interface DailyRevenue { date: string; revenue: number; count: number; }
interface TopProduct { product_name: string; total_sold: number; total_revenue: number; }
interface Summary { total_orders: number; total_revenue: number; paid_orders: number; pending_orders: number; }
interface Props {
    dailyRevenue: DailyRevenue[];
    topProducts: TopProduct[];
    summary: Summary;
    period: string;
}

const COLORS = ['#14B8A6', '#6366F1', '#F59E0B', '#EF4444', '#8B5CF6', '#EC4899', '#10B981', '#3B82F6', '#F97316', '#A3E635'];

export default function Reports({ dailyRevenue, topProducts, summary, period }: Props) {
    const [selectedPeriod, setSelectedPeriod] = useState(period);

    const applyPeriod = (p: string) => {
        setSelectedPeriod(p);
        router.get('/admin/reports', { period: p }, { preserveState: true });
    };

    return (
        <AdminLayout title="Laporan & Rekap">
            {/* Period Selector */}
            <div className="mb-6 flex items-center gap-3">
                {[['7', '7 Hari'], ['30', '30 Hari'], ['90', '90 Hari'], ['365', '1 Tahun']].map(([val, label]) => (
                    <button key={val} onClick={() => applyPeriod(val)}
                        className={`rounded-lg px-4 py-2 text-sm font-medium transition ${selectedPeriod === val ? 'bg-brand-teal text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                        {label}
                    </button>
                ))}
                <a href={`/admin/reports/export?period=${selectedPeriod}`}
                    className="ml-auto flex items-center gap-2 rounded-lg bg-green-600 px-4 py-2 text-sm font-medium text-white hover:bg-green-700">
                    <Download className="h-4 w-4" /> Export CSV
                </a>
            </div>

            {/* Summary Cards */}
            <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
                {[
                    { label: 'Total Revenue', value: formatRupiah(summary.total_revenue ?? 0), icon: DollarSign, color: 'bg-brand-teal' },
                    { label: 'Total Orders', value: summary.total_orders ?? 0, icon: ShoppingBag, color: 'bg-brand-coral' },
                    { label: 'Order Terbayar', value: summary.paid_orders ?? 0, icon: TrendingUp, color: 'bg-green-500' },
                    { label: 'Order Pending', value: summary.pending_orders ?? 0, icon: ShoppingBag, color: 'bg-yellow-500' },
                ].map(card => (
                    <div key={card.label} className="rounded-xl border border-gray-100 bg-white p-5 shadow-sm">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs text-gray-500">{card.label}</p>
                                <p className="mt-1 text-xl font-bold text-gray-800">{card.value}</p>
                            </div>
                            <div className={`rounded-full p-2.5 ${card.color}`}>
                                <card.icon className="h-5 w-5 text-white" />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
                {/* Daily Revenue Chart */}
                <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 font-heading text-base font-semibold text-gray-800">Revenue Harian</h2>
                    {dailyRevenue.length === 0 ? (
                        <div className="flex h-64 items-center justify-center text-gray-400">Tidak ada data</div>
                    ) : (
                        <ResponsiveContainer width="100%" height={280}>
                            <BarChart data={dailyRevenue}>
                                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={v => v.slice(5)} />
                                <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `${(v / 1000).toFixed(0)}k`} />
                                <Tooltip
                                    formatter={(v: number) => [formatRupiah(v), 'Revenue']}
                                    contentStyle={{ fontSize: 12, borderRadius: 8 }}
                                />
                                <Bar dataKey="revenue" fill="#14B8A6" radius={[4, 4, 0, 0]} />
                            </BarChart>
                        </ResponsiveContainer>
                    )}
                </div>

                {/* Top Products */}
                <div className="rounded-xl border border-gray-100 bg-white p-6 shadow-sm">
                    <h2 className="mb-4 font-heading text-base font-semibold text-gray-800">Produk Terlaris</h2>
                    {topProducts.length === 0 ? (
                        <div className="flex h-64 items-center justify-center text-gray-400">Tidak ada data</div>
                    ) : (
                        <div className="space-y-3">
                            {topProducts.map((p, i) => (
                                <div key={i} className="flex items-center gap-3">
                                    <span className="flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold text-white"
                                        style={{ backgroundColor: COLORS[i % COLORS.length] }}>
                                        {i + 1}
                                    </span>
                                    <div className="flex-1 min-w-0">
                                        <p className="truncate text-sm font-medium text-gray-800">{p.product_name}</p>
                                        <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-gray-100">
                                            <div className="h-full rounded-full transition-all"
                                                style={{
                                                    width: `${(p.total_sold / (topProducts[0]?.total_sold || 1)) * 100}%`,
                                                    backgroundColor: COLORS[i % COLORS.length]
                                                }} />
                                        </div>
                                    </div>
                                    <div className="text-right shrink-0">
                                        <p className="text-sm font-bold text-gray-800">{p.total_sold} terjual</p>
                                        <p className="text-xs text-gray-500">{formatRupiah(p.total_revenue)}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </AdminLayout>
    );
}
