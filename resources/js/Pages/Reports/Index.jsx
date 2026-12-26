import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    ArrowDownLeft,
    ArrowUpRight,
    Wallet,
    FileText,
    FileSpreadsheet,
    Search,
    Download,
    ChartNoAxesCombined,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency } from '../../Utils/formatCurrency';

const months = [
    'Januari', 'Februari', 'Maret', 'April',
    'Mei', 'Juni', 'Juli', 'Agustus',
    'September', 'Oktober', 'November', 'Desember',
];

function SummaryCard({
    title,
    value,
    icon: Icon,
    color,
    description,
    isCurrency = true,
}) {
    return (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
            <div className="flex items-center justify-between">
                <div>
                    <p className="text-sm text-[var(--app-muted)]">{title}</p>

                    <h2 className={`mt-2 text-xl font-bold ${color}`}>
                        {isCurrency
                            ? formatCurrency(value)
                            : Number(value || 0).toLocaleString('id-ID')}
                    </h2>

                    <p className="mt-2 text-xs text-[var(--app-muted)]">
                        {description}
                    </p>
                </div>

                <div className="rounded-xl bg-[var(--app-primary)]/10 p-3 text-[var(--app-primary)]">
                    <Icon size={23} />
                </div>
            </div>
        </div>
    );
}

export default function Index({
    summary = {},
    chartData = [],
    categoryExpenses = [],
    transactions = [],
    filters = {},
}) {
    const now = new Date();

    const [month, setMonth] = useState(
        Number(filters.month || now.getMonth() + 1)
    );
    const [year, setYear] = useState(
        Number(filters.year || now.getFullYear())
    );
    const [search, setSearch] = useState('');

    const filteredTransactions = useMemo(() => {
        return transactions.filter((transaction) =>
            `${transaction.title || ''} ${transaction.category?.name || ''}`
                .toLowerCase()
                .includes(search.toLowerCase())
        );
    }, [transactions, search]);

    const income = Number(summary.income || 0);
    const expense = Number(summary.expense || 0);
    const net = income - expense;

    const maxChartValue = Math.max(
        1,
        ...chartData.map((item) =>
            Math.max(Number(item.income || 0), Number(item.expense || 0))
        )
    );

    const applyFilter = (event) => {
        event.preventDefault();

        router.get(
            '/reports',
            { month, year },
            { preserveState: true, preserveScroll: true }
        );
    };

    const exportReport = (type) => {
        window.location.href = `/reports/export/${type}?month=${month}&year=${year}`;
    };

    return (
        <>
            <Head title="Financial Reports" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Financial Reports
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Analisis pemasukan dan pengeluaran keuanganmu.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => exportReport('pdf')}
                            className="flex items-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-4 py-3 text-sm font-semibold text-[var(--app-text)] transition hover:border-[var(--app-primary)]"
                        >
                            <FileText size={17} />
                            PDF
                            <Download size={14} />
                        </button>

                        <button
                            type="button"
                            onClick={() => exportReport('excel')}
                            className="flex items-center gap-2 rounded-xl bg-[var(--app-primary)] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)]"
                        >
                            <FileSpreadsheet size={17} />
                            Excel
                            <Download size={14} />
                        </button>
                    </div>
                </div>

                {/* Filter */}
                <form
                    onSubmit={applyFilter}
                    className="flex flex-col gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 sm:flex-row sm:items-end"
                >
                    <div className="flex-1">
                        <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                            Bulan
                        </label>
                        <select
                            value={month}
                            onChange={(e) => setMonth(Number(e.target.value))}
                            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                        >
                            {months.map((item, index) => (
                                <option key={item} value={index + 1}>
                                    {item}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div className="flex-1">
                        <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                            Tahun
                        </label>
                        <input
                            type="number"
                            min="2000"
                            max="2100"
                            value={year}
                            onChange={(e) => setYear(Number(e.target.value))}
                            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-xl bg-[var(--app-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)]"
                    >
                        Tampilkan Laporan
                    </button>
                </form>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                        title="Total Pemasukan"
                        value={income}
                        icon={ArrowDownLeft}
                        color="text-emerald-600"
                        description="Pemasukan pada periode ini"
                    />
                    <SummaryCard
                        title="Total Pengeluaran"
                        value={expense}
                        icon={ArrowUpRight}
                        color="text-rose-500"
                        description="Pengeluaran pada periode ini"
                    />
                    <SummaryCard
                        title="Saldo Bersih"
                        value={net}
                        icon={Wallet}
                        color={net >= 0 ? 'text-emerald-600' : 'text-rose-500'}
                        description="Pemasukan dikurangi pengeluaran"
                    />
                    <SummaryCard
                        title="Jumlah Transaksi"
                        value={Number(summary.transaction_count || 0)}
                        icon={ChartNoAxesCombined}
                        color="text-[var(--app-primary)]"
                        description="Total transaksi tercatat"
                        isCurrency={false}
                    />
                </div>

                {/* Cash Flow Chart */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                    <div className="mb-6">
                        <h2 className="font-bold text-[var(--app-text)]">
                            Grafik Arus Kas
                        </h2>
                        <p className="mt-1 text-xs text-[var(--app-muted)]">
                            Perbandingan pemasukan dan pengeluaran setiap hari.
                        </p>
                    </div>

                    {chartData.length > 0 ? (
                        <div className="space-y-4">
                            {chartData.map((item, index) => (
                                <div key={item.date || index}>
                                    <div className="mb-2 flex items-center justify-between gap-3 text-xs">
                                        <span className="font-medium text-[var(--app-text)]">
                                            {item.label || item.date}
                                        </span>
                                        <span className="text-[var(--app-muted)]">
                                            {formatCurrency(
                                                Number(item.income || 0) +
                                                Number(item.expense || 0)
                                            )}
                                        </span>
                                    </div>

                                    <div className="space-y-1.5">
                                        <div className="h-2 overflow-hidden rounded-full bg-[var(--app-border)]">
                                            <div
                                                className="h-full rounded-full bg-emerald-500 transition-all duration-500"
                                                style={{
                                                    width: `${(Number(item.income || 0) / maxChartValue) * 100}%`,
                                                }}
                                            />
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[var(--app-border)]">
                                            <div
                                                className="h-full rounded-full bg-rose-500 transition-all duration-500"
                                                style={{
                                                    width: `${(Number(item.expense || 0) / maxChartValue) * 100}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="py-12 text-center text-sm text-[var(--app-muted)]">
                            Belum ada data arus kas pada periode ini.
                        </p>
                    )}

                    <div className="mt-6 flex flex-wrap gap-5 border-t border-[var(--app-border)] pt-4 text-xs">
                        <span className="flex items-center gap-2 text-[var(--app-muted)]">
                            <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                            Pemasukan
                        </span>
                        <span className="flex items-center gap-2 text-[var(--app-muted)]">
                            <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                            Pengeluaran
                        </span>
                    </div>
                </div>

                {/* Category Expenses */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                    <div className="mb-5">
                        <h2 className="font-bold text-[var(--app-text)]">
                            Pengeluaran per Kategori
                        </h2>
                        <p className="mt-1 text-xs text-[var(--app-muted)]">
                            Kategori dengan pengeluaran pada periode terpilih.
                        </p>
                    </div>

                    {categoryExpenses.length > 0 ? (
                        <div className="space-y-5">
                            {categoryExpenses.map((item, index) => {
                                const percentage = Number(item.percentage || 0);

                                return (
                                    <div key={item.category_id || index}>
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <span className="text-sm font-medium text-[var(--app-text)]">
                                                {item.category?.name ||
                                                    item.name ||
                                                    'Lainnya'}
                                            </span>
                                            <span className="text-sm font-semibold text-[var(--app-text)]">
                                                {formatCurrency(item.total || 0)}
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-[var(--app-border)]">
                                            <div
                                                className="h-full rounded-full bg-[var(--app-primary)] transition-all duration-500"
                                                style={{
                                                    width: `${Math.min(percentage, 100)}%`,
                                                }}
                                            />
                                        </div>

                                        <p className="mt-1 text-right text-xs text-[var(--app-muted)]">
                                            {percentage.toFixed(1)}%
                                        </p>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <p className="py-10 text-center text-sm text-[var(--app-muted)]">
                            Belum ada pengeluaran berdasarkan kategori.
                        </p>
                    )}
                </div>

                {/* Transactions */}
                <div className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="flex flex-col justify-between gap-4 border-b border-[var(--app-border)] p-5 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Detail Transaksi
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Rincian transaksi dalam laporan ini.
                            </p>
                        </div>

                        <div className="relative">
                            <Search
                                size={17}
                                className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                            />
                            <input
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                placeholder="Cari transaksi..."
                                className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)] sm:w-64"
                            />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[650px] text-left">
                            <thead>
                                <tr className="border-b border-[var(--app-border)] bg-[var(--app-bg)] text-xs text-[var(--app-muted)]">
                                    <th className="px-5 py-4 font-semibold">Transaksi</th>
                                    <th className="px-5 py-4 font-semibold">Kategori</th>
                                    <th className="px-5 py-4 font-semibold">Tanggal</th>
                                    <th className="px-5 py-4 text-right font-semibold">Nominal</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredTransactions.length > 0 ? (
                                    filteredTransactions.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="border-b border-[var(--app-border)] last:border-0"
                                        >
                                            <td className="px-5 py-4">
                                                <p className="text-sm font-semibold text-[var(--app-text)]">
                                                    {item.title}
                                                </p>
                                            </td>
                                            <td className="px-5 py-4 text-sm text-[var(--app-muted)]">
                                                {item.category?.name || '-'}
                                            </td>
                                            <td className="px-5 py-4 text-sm text-[var(--app-muted)]">
                                                {item.transaction_date
                                                    ? new Date(
                                                          `${item.transaction_date}T00:00:00`
                                                      ).toLocaleDateString('id-ID')
                                                    : '-'}
                                            </td>
                                            <td
                                                className={`px-5 py-4 text-right text-sm font-bold ${
                                                    item.type === 'income'
                                                        ? 'text-emerald-600'
                                                        : 'text-rose-500'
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
                                            className="px-5 py-12 text-center text-sm text-[var(--app-muted)]"
                                        >
                                            Tidak ada transaksi yang ditemukan.
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Financial Reports">{page}</MainLayout>
);