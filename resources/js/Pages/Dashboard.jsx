
import { motion } from 'framer-motion';
import {
    Wallet,
    TrendingUp,
    TrendingDown,
    Layers,
    Plus,
    ArrowUpRight,
    ArrowDownRight,
    MoreHorizontal,
} from 'lucide-react';

import { Link, Head } from '@inertiajs/react';
import MainLayout from '../Layouts/MainLayout';
import StatCard from '../Components/StatCard';
import CashFlowChart from '../Components/CashFlowChart';
import { formatCurrency } from '../Utils/formatCurrency';

export default function Dashboard({
    today,
    stats,
    summary,
    chartData,
    recentTransactions,
}) {
    return (
        <MainLayout title="Dashboard">
            <Head title="Dashboard" />

            <div className="mx-auto max-w-[1600px] space-y-8">

                {/* HEADER */}
                <motion.div
                    initial={{ opacity: 0, y: 15 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex flex-col justify-between gap-4 md:flex-row md:items-center"
                >
                    <div>
                        <p className="text-sm text-[var(--app-muted)]">{today}</p>

                        <h1 className="mt-2 text-3xl font-bold text-[var(--app-text)]">
                            Dashboard
                        </h1>

                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Selamat datang kembali! Pantau kondisi keuanganmu.
                        </p>
                    </div>

                    <Link
                        href="/transactions"
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#087F70]"
                    >
                        <Plus size={18} />
                        Tambah Transaksi
                    </Link>
                </motion.div>

                {/* STATISTICS */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                    <StatCard
                        title="Total Saldo"
                        amount={formatCurrency(stats.balance)}
                        change="Seluruh dompet"
                        icon={Wallet}
                        color="bg-teal-500/10 text-teal-600"
                    />

                    <StatCard
                        title="Total Pemasukan"
                        amount={formatCurrency(stats.income)}
                        change="Bulan ini"
                        icon={TrendingUp}
                        color="bg-emerald-500/10 text-emerald-600"
                    />

                    <StatCard
                        title="Total Pengeluaran"
                        amount={formatCurrency(stats.expense)}
                        change="Bulan ini"
                        icon={TrendingDown}
                        color="bg-rose-500/10 text-rose-600"
                        positive={false}
                    />

                    <StatCard
                        title="Jumlah Dompet"
                        amount={`${stats.walletCount} Dompet`}
                        change="Dompet terdaftar"
                        icon={Layers}
                        color="bg-amber-500/10 text-amber-600"
                    />
                </div>

                {/* CHART AND SUMMARY */}
                <div className="grid gap-6 xl:grid-cols-3">

                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.1 }}
                        className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-sm transition-colors duration-300 xl:col-span-2 md:p-7"
                    >
                        <div className="mb-6 flex items-center justify-between">
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Arus Keuangan
                                </h2>

                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Perbandingan pemasukan dan pengeluaran
                                </p>
                            </div>

                            <span className="rounded-lg border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-2 text-xs text-[var(--app-muted)]">
                                6 Bulan Terakhir
                            </span>
                        </div>

                        <CashFlowChart data={chartData} />
                    </motion.section>

                    {/* FINANCIAL SUMMARY */}
                    <motion.section
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 }}
                        className="rounded-2xl bg-gradient-to-br from-[#0F9D8A] to-[#087F70] p-6 text-white shadow-lg shadow-teal-900/10"
                    >
                        <div className="flex items-center justify-between">
                            <p className="text-sm text-teal-50">
                                Ringkasan Keuangan
                            </p>

                            <MoreHorizontal className="text-teal-100" />
                        </div>

                        <p className="mt-8 text-sm text-teal-100">
                            Saldo yang tersedia
                        </p>

                        <h2 className="mt-2 text-3xl font-bold">
                            {formatCurrency(summary.balance)}
                        </h2>

                        <div className="mt-8 space-y-5">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-teal-50">
                                    <ArrowUpRight size={18} />
                                    Pemasukan
                                </div>

                                <span className="font-semibold">
                                    {formatCurrency(summary.income)}
                                </span>
                            </div>

                            <div className="h-px bg-white/20" />

                            <div className="flex items-center justify-between">
                                <div className="flex items-center gap-2 text-sm text-teal-50">
                                    <ArrowDownRight size={18} />
                                    Pengeluaran
                                </div>

                                <span className="font-semibold">
                                    {formatCurrency(summary.expense)}
                                </span>
                            </div>
                        </div>

                        <div className="mt-8 rounded-xl border border-white/10 bg-white/10 p-4">
                            <p className="text-xs text-teal-100">
                                Sisa pemasukan bulan ini
                            </p>

                            <p className="mt-1 text-xl font-bold">
                                {formatCurrency(summary.remaining)}
                            </p>
                        </div>
                    </motion.section>
                </div>

                {/* RECENT TRANSACTIONS */}
                <section className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-sm transition-colors duration-300">
                    <div className="flex items-center justify-between p-5 md:p-7">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Transaksi Terbaru
                            </h2>

                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Aktivitas keuangan terakhir
                            </p>
                        </div>

                        <Link
                            href="/transactions"
                            className="text-sm font-semibold text-[#0F9D8A] transition hover:text-[#087F70]"
                        >
                            Lihat Semua
                        </Link>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[600px] text-left">
                            <thead className="border-y border-[var(--app-border)] bg-[var(--app-bg)]">
                                <tr className="text-xs text-[var(--app-muted)]">
                                    <th className="px-7 py-4 font-medium">TRANSAKSI</th>
                                    <th className="px-7 py-4 font-medium">KATEGORI</th>
                                    <th className="px-7 py-4 font-medium">TANGGAL</th>
                                    <th className="px-7 py-4 text-right font-medium">JUMLAH</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--app-border)]">
                                {recentTransactions.length > 0 ? (
                                    recentTransactions.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="transition hover:bg-[var(--app-bg)]"
                                        >
                                            <td className="px-7 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div
                                                        className={`rounded-xl p-2 ${
                                                            item.type === 'income'
                                                                ? 'bg-emerald-500/10 text-emerald-600'
                                                                : 'bg-rose-500/10 text-rose-600'
                                                        }`}
                                                    >
                                                        {item.type === 'income'
                                                            ? <ArrowDownRight size={18} />
                                                            : <ArrowUpRight size={18} />
                                                        }
                                                    </div>

                                                    <div>
                                                        <span className="text-sm font-medium text-[var(--app-text)]">
                                                            {item.name}
                                                        </span>

                                                        <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                            {item.wallet}
                                                        </p>
                                                    </div>
                                                </div>
                                            </td>

                                            <td className="px-7 py-4 text-sm text-[var(--app-muted)]">
                                                {item.category}
                                            </td>

                                            <td className="px-7 py-4 text-sm text-[var(--app-muted)]">
                                                {item.date}
                                            </td>

                                            <td
                                                className={`px-7 py-4 text-right text-sm font-semibold ${
                                                    item.type === 'income'
                                                        ? 'text-emerald-600'
                                                        : 'text-rose-600'
                                                }`}
                                            >
                                                {item.type === 'income' ? '+' : '-'}
                                                {formatCurrency(item.amount)}
                                            </td>
                                        </tr>
                                    ))
                                ) : (
                                    <tr>
                                        <td
                                            colSpan="4"
                                            className="px-7 py-12 text-center text-sm text-[var(--app-muted)]"
                                        >
                                            Belum ada transaksi. Mulai catat keuanganmu!
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </section>

            </div>
        </MainLayout>
    );
}
