
import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    TrendingUp,
    TrendingDown,
    Wallet,
    Lightbulb,
    Target,
    ArrowUpRight,
    ArrowDownRight,
    CalendarDays,
    PieChart,
    BarChart3,
    Activity,
    AlertTriangle,
    CheckCircle2,
    Sparkles,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency } from '../../Utils/formatCurrency';

function InsightCard({ title, value, description, icon: Icon, color, bg }) {
    return (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
            <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm text-[var(--app-muted)]">{title}</p>
                    <h2 className={`mt-2 text-xl font-bold ${color}`}>
                        {value}
                    </h2>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--app-muted)]">
                        {description}
                    </p>
                </div>
                <div className={`rounded-xl p-3 ${bg}`}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}

function ProgressBar({ percentage, color = 'bg-[var(--app-primary)]' }) {
    return (
        <div className="h-2 overflow-hidden rounded-full bg-[var(--app-border)]">
            <div
                className={`h-full rounded-full transition-all duration-700 ${color}`}
                style={{
                    width: `${Math.min(Math.max(percentage, 0), 100)}%`,
                }}
            />
        </div>
    );
}

export default function Index({
    summary = {},
    categoryExpenses = [],
    monthlyData = [],
    comparison = {},
    filters = {},
}) {
    const today = new Date();

    const [month, setMonth] = useState(
        Number(filters.month || today.getMonth() + 1)
    );

    const [year, setYear] = useState(
        Number(filters.year || today.getFullYear())
    );

    const income = Number(summary.income || 0);
    const expense = Number(summary.expense || 0);
    const balance = Number(summary.balance ?? income - expense);

    const savingsRate =
        income > 0 ? (balance / income) * 100 : 0;

    const expenseRatio =
        income > 0 ? (expense / income) * 100 : 0;

    const previousIncome = Number(comparison.previous_income || 0);
    const previousExpense = Number(comparison.previous_expense || 0);

    const incomeChange =
        previousIncome > 0
            ? ((income - previousIncome) / previousIncome) * 100
            : null;

    const expenseChange =
        previousExpense > 0
            ? ((expense - previousExpense) / previousExpense) * 100
            : null;

    const maxMonthlyValue = Math.max(
        1,
        ...monthlyData.map((item) =>
            Math.max(
                Number(item.income || 0),
                Number(item.expense || 0)
            )
        )
    );

    const maxCategoryValue = Math.max(
        1,
        ...categoryExpenses.map((item) => Number(item.total || 0))
    );

    const recommendations = useMemo(() => {
        const items = [];

        if (income === 0 && expense === 0) {
            items.push({
                title: 'Mulai catat transaksi',
                description:
                    'Belum ada data keuangan pada periode ini. Catat pemasukan dan pengeluaran agar analisis dapat ditampilkan.',
                icon: Activity,
                type: 'info',
            });
        } else {
            if (income === 0 && expense > 0) {
                items.push({
                    title: 'Belum ada pemasukan tercatat',
                    description:
                        'Pengeluaran sudah tercatat, tetapi belum ada pemasukan pada periode ini. Pastikan semua transaksi tercatat dengan benar.',
                    icon: AlertTriangle,
                    type: 'warning',
                });
            } else if (expense > income) {
                items.push({
                    title: 'Pengeluaran melebihi pemasukan',
                    description:
                        'Total pengeluaran lebih besar daripada pemasukan. Periksa kembali transaksi dan kategori pengeluaran.',
                    icon: AlertTriangle,
                    type: 'warning',
                });
            } else {
                items.push({
                    title: 'Arus kas positif',
                    description:
                        'Pemasukan lebih besar daripada pengeluaran pada periode ini. Pertahankan pencatatan keuangan secara konsisten.',
                    icon: CheckCircle2,
                    type: 'success',
                });
            }

            if (expenseRatio > 80) {
                items.push({
                    title: 'Rasio pengeluaran cukup tinggi',
                    description:
                        'Pengeluaran menggunakan lebih dari 80% pemasukan. Evaluasi kebutuhan dan pengeluaran yang dapat ditunda.',
                    icon: Target,
                    type: 'warning',
                });
            }

            if (categoryExpenses.length > 0) {
                const largest = [...categoryExpenses].sort(
                    (a, b) => Number(b.total || 0) - Number(a.total || 0)
                )[0];

                items.push({
                    title: `Pengeluaran terbesar: ${largest.name || largest.category?.name || 'Kategori'}`,
                    description: `Kategori ini mencatat pengeluaran sebesar ${formatCurrency(largest.total)}. Periksa transaksi di dalam kategori tersebut.`,
                    icon: PieChart,
                    type: 'info',
                });
            }

            if (savingsRate >= 20) {
                items.push({
                    title: 'Sisa pemasukan masih positif',
                    description:
                        'Sebagian pemasukan masih tersisa setelah pengeluaran. Kamu dapat mempertimbangkan alokasi untuk tujuan tabungan.',
                    icon: Sparkles,
                    type: 'success',
                });
            }
        }

        return items;
    }, [
        income,
        expense,
        expenseRatio,
        savingsRate,
        categoryExpenses,
    ]);

    const applyFilter = (nextMonth, nextYear) => {
        setMonth(nextMonth);
        setYear(nextYear);

        router.get(
            '/insights',
            {
                month: nextMonth,
                year: nextYear,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    const formatChange = (value) => {
        if (value === null) return 'Belum ada data pembanding';

        const sign = value > 0 ? '+' : '';
        return `${sign}${value.toFixed(1)}%`;
    };

    const isExpenseIncreasing = expenseChange !== null && expenseChange > 0;

    return (
        <>
            <Head title="Financial Insights" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Financial Insights
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Pahami pola dan kondisi keuanganmu berdasarkan
                            transaksi.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={month}
                            onChange={(e) =>
                                applyFilter(Number(e.target.value), year)
                            }
                            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                        >
                            {[
                                'Januari',
                                'Februari',
                                'Maret',
                                'April',
                                'Mei',
                                'Juni',
                                'Juli',
                                'Agustus',
                                'September',
                                'Oktober',
                                'November',
                                'Desember',
                            ].map((name, index) => (
                                <option key={name} value={index + 1}>
                                    {name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={year}
                            onChange={(e) =>
                                applyFilter(month, Number(e.target.value))
                            }
                            className="rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                        >
                            {Array.from(
                                { length: 6 },
                                (_, index) => today.getFullYear() - index
                            ).map((itemYear) => (
                                <option key={itemYear} value={itemYear}>
                                    {itemYear}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {/* Main Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <InsightCard
                        title="Total Pemasukan"
                        value={formatCurrency(income)}
                        description="Seluruh pemasukan pada periode ini."
                        icon={TrendingUp}
                        color="text-emerald-600"
                        bg="bg-emerald-500/10 text-emerald-600"
                    />

                    <InsightCard
                        title="Total Pengeluaran"
                        value={formatCurrency(expense)}
                        description="Seluruh pengeluaran pada periode ini."
                        icon={TrendingDown}
                        color="text-rose-500"
                        bg="bg-rose-500/10 text-rose-500"
                    />

                    <InsightCard
                        title="Sisa Keuangan"
                        value={formatCurrency(balance)}
                        description="Selisih antara pemasukan dan pengeluaran."
                        icon={Wallet}
                        color={
                            balance >= 0
                                ? 'text-emerald-600'
                                : 'text-rose-500'
                        }
                        bg="bg-teal-500/10 text-teal-600"
                    />

                    <InsightCard
                        title="Rasio Pengeluaran"
                        value={`${expenseRatio.toFixed(1)}%`}
                        description="Persentase pengeluaran dibanding pemasukan."
                        icon={Target}
                        color="text-[var(--app-primary)]"
                        bg="bg-[var(--app-primary)]/10 text-[var(--app-primary)]"
                    />
                </div>

                {/* Financial Health */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 xl:col-span-2">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-[var(--app-primary)]/10 p-3 text-[var(--app-primary)]">
                                <Activity size={21} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Kondisi Keuangan
                                </h2>
                                <p className="text-xs text-[var(--app-muted)]">
                                    Ringkasan penggunaan pemasukan.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-6">
                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="text-sm font-medium text-[var(--app-text)]">
                                        Rasio Pengeluaran
                                    </span>
                                    <span className="text-sm font-bold text-rose-500">
                                        {expenseRatio.toFixed(1)}%
                                    </span>
                                </div>
                                <ProgressBar
                                    percentage={expenseRatio}
                                    color="bg-rose-500"
                                />
                                <p className="mt-2 text-xs text-[var(--app-muted)]">
                                    {formatCurrency(expense)} dari{' '}
                                    {formatCurrency(income)} pemasukan telah
                                    digunakan.
                                </p>
                            </div>

                            <div>
                                <div className="mb-2 flex items-center justify-between gap-3">
                                    <span className="text-sm font-medium text-[var(--app-text)]">
                                        Rasio Sisa Pemasukan
                                    </span>
                                    <span className="text-sm font-bold text-emerald-600">
                                        {savingsRate.toFixed(1)}%
                                    </span>
                                </div>
                                <ProgressBar
                                    percentage={savingsRate}
                                    color="bg-emerald-500"
                                />
                                <p className="mt-2 text-xs text-[var(--app-muted)]">
                                    Sisa pemasukan setelah dikurangi
                                    pengeluaran.
                                </p>
                            </div>
                        </div>

                        <div className="mt-7 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-4">
                            <div className="flex items-center justify-between gap-3">
                                <div>
                                    <p className="text-xs text-[var(--app-muted)]">
                                        Kondisi arus kas
                                    </p>
                                    <h3
                                        className={`mt-1 font-bold ${
                                            balance >= 0
                                                ? 'text-emerald-600'
                                                : 'text-rose-500'
                                        }`}
                                    >
                                        {balance > 0
                                            ? 'Surplus'
                                            : balance < 0
                                              ? 'Defisit'
                                              : 'Seimbang'}
                                    </h3>
                                </div>
                                <div
                                    className={`rounded-xl p-3 ${
                                        balance >= 0
                                            ? 'bg-emerald-500/10 text-emerald-600'
                                            : 'bg-rose-500/10 text-rose-500'
                                    }`}
                                >
                                    {balance >= 0 ? (
                                        <TrendingUp size={23} />
                                    ) : (
                                        <TrendingDown size={23} />
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Comparison */}
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="mb-5 flex items-center gap-3">
                            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                                <BarChart3 size={21} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Perbandingan Bulanan
                                </h2>
                                <p className="text-xs text-[var(--app-muted)]">
                                    Dibanding bulan sebelumnya.
                                </p>
                            </div>
                        </div>

                        <div className="space-y-5">
                            <div>
                                <p className="text-xs text-[var(--app-muted)]">
                                    Perubahan Pemasukan
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    {incomeChange !== null &&
                                    incomeChange >= 0 ? (
                                        <ArrowUpRight
                                            size={20}
                                            className="text-emerald-600"
                                        />
                                    ) : (
                                        <ArrowDownRight
                                            size={20}
                                            className="text-rose-500"
                                        />
                                    )}
                                    <span
                                        className={`text-xl font-bold ${
                                            incomeChange !== null &&
                                            incomeChange >= 0
                                                ? 'text-emerald-600'
                                                : 'text-rose-500'
                                        }`}
                                    >
                                        {formatChange(incomeChange)}
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Sebelumnya:{' '}
                                    {formatCurrency(previousIncome)}
                                </p>
                            </div>

                            <div className="border-t border-[var(--app-border)] pt-5">
                                <p className="text-xs text-[var(--app-muted)]">
                                    Perubahan Pengeluaran
                                </p>
                                <div className="mt-2 flex items-center gap-2">
                                    {isExpenseIncreasing ? (
                                        <ArrowUpRight
                                            size={20}
                                            className="text-rose-500"
                                        />
                                    ) : (
                                        <ArrowDownRight
                                            size={20}
                                            className="text-emerald-600"
                                        />
                                    )}
                                    <span
                                        className={`text-xl font-bold ${
                                            isExpenseIncreasing
                                                ? 'text-rose-500'
                                                : 'text-emerald-600'
                                        }`}
                                    >
                                        {formatChange(expenseChange)}
                                    </span>
                                </div>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Sebelumnya:{' '}
                                    {formatCurrency(previousExpense)}
                                </p>
                            </div>
                        </div>

                        <p className="mt-6 rounded-xl bg-[var(--app-bg)] p-3 text-xs leading-relaxed text-[var(--app-muted)]">
                            Kenaikan pemasukan dan pengeluaran dihitung
                            berdasarkan perbandingan nominal dengan bulan
                            sebelumnya.
                        </p>
                    </div>
                </div>

                {/* Charts */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
                    {/* Monthly Trend */}
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                                <BarChart3 size={21} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Tren Keuangan
                                </h2>
                                <p className="text-xs text-[var(--app-muted)]">
                                    Perkembangan pemasukan dan pengeluaran.
                                </p>
                            </div>
                        </div>

                        <div className="mb-5 flex flex-wrap gap-4">
                            <div className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
                                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                                Pemasukan
                            </div>
                            <div className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
                                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" />
                                Pengeluaran
                            </div>
                        </div>

                        {monthlyData.length > 0 ? (
                            <div className="space-y-5">
                                {monthlyData.map((item, index) => {
                                    const itemIncome = Number(
                                        item.income || 0
                                    );
                                    const itemExpense = Number(
                                        item.expense || 0
                                    );

                                    return (
                                        <div key={item.month || index}>
                                            <div className="mb-2 flex items-center justify-between">
                                                <span className="text-xs font-semibold text-[var(--app-text)]">
                                                    {item.label ||
                                                        item.month ||
                                                        `Periode ${index + 1}`}
                                                </span>
                                                <span className="text-[10px] text-[var(--app-muted)]">
                                                    {formatCurrency(
                                                        itemIncome +
                                                            itemExpense
                                                    )}
                                                </span>
                                            </div>

                                            <div className="space-y-2">
                                                <div className="h-3 overflow-hidden rounded-full bg-[var(--app-border)]">
                                                    <div
                                                        className="h-full rounded-full bg-emerald-500 transition-all duration-700"
                                                        style={{
                                                            width: `${(itemIncome / maxMonthlyValue) * 100}%`,
                                                        }}
                                                    />
                                                </div>

                                                <div className="h-3 overflow-hidden rounded-full bg-[var(--app-border)]">
                                                    <div
                                                        className="h-full rounded-full bg-rose-500 transition-all duration-700"
                                                        style={{
                                                            width: `${(itemExpense / maxMonthlyValue) * 100}%`,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-12 text-center text-sm text-[var(--app-muted)]">
                                Belum ada data tren keuangan.
                            </div>
                        )}
                    </div>

                    {/* Category Analysis */}
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="mb-6 flex items-center gap-3">
                            <div className="rounded-xl bg-rose-500/10 p-3 text-rose-500">
                                <PieChart size={21} />
                            </div>
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Analisis Kategori
                                </h2>
                                <p className="text-xs text-[var(--app-muted)]">
                                    Kategori pengeluaran terbesar.
                                </p>
                            </div>
                        </div>

                        {categoryExpenses.length > 0 ? (
                            <div className="space-y-5">
                                {categoryExpenses.map((category, index) => {
                                    const total = Number(
                                        category.total || 0
                                    );

                                    const percentage =
                                        category.percentage !== undefined
                                            ? Number(category.percentage)
                                            : expense > 0
                                              ? (total / expense) * 100
                                              : 0;

                                    return (
                                        <div key={category.id || index}>
                                            <div className="mb-2 flex items-center justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="truncate text-sm font-semibold text-[var(--app-text)]">
                                                        {category.name ||
                                                            category.category
                                                                ?.name ||
                                                            'Tanpa kategori'}
                                                    </p>
                                                    <p className="mt-1 text-[10px] text-[var(--app-muted)]">
                                                        {percentage.toFixed(1)}%
                                                        dari total pengeluaran
                                                    </p>
                                                </div>
                                                <p className="shrink-0 text-sm font-bold text-[var(--app-text)]">
                                                    {formatCurrency(total)}
                                                </p>
                                            </div>

                                            <ProgressBar
                                                percentage={percentage}
                                                color={
                                                    index === 0
                                                        ? 'bg-rose-500'
                                                        : 'bg-[var(--app-primary)]'
                                                }
                                            />
                                        </div>
                                    );
                                })}
                            </div>
                        ) : (
                            <div className="py-12 text-center text-sm text-[var(--app-muted)]">
                                Belum ada data kategori pengeluaran.
                            </div>
                        )}
                    </div>
                </div>

                {/* Recommendations */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 sm:p-6">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600">
                            <Lightbulb size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Insight & Rekomendasi
                            </h2>
                            <p className="text-xs text-[var(--app-muted)]">
                                Saran sederhana berdasarkan data keuanganmu.
                            </p>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                        {recommendations.map((item, index) => {
                            const Icon = item.icon;

                            const styles = {
                                success:
                                    'bg-emerald-500/10 text-emerald-600',
                                warning: 'bg-amber-500/10 text-amber-600',
                                info: 'bg-[var(--app-primary)]/10 text-[var(--app-primary)]',
                            };

                            return (
                                <div
                                    key={index}
                                    className="flex items-start gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-4"
                                >
                                    <div
                                        className={`rounded-lg p-2 ${styles[item.type]}`}
                                    >
                                        <Icon size={19} />
                                    </div>
                                    <div>
                                        <h3 className="text-sm font-bold text-[var(--app-text)]">
                                            {item.title}
                                        </h3>
                                        <p className="mt-1 text-xs leading-relaxed text-[var(--app-muted)]">
                                            {item.description}
                                        </p>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    <p className="mt-5 text-[10px] text-[var(--app-muted)]">
                        Insight dibuat berdasarkan aturan sederhana dari
                        catatan transaksi, bukan prediksi atau nasihat
                        keuangan profesional.
                    </p>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Financial Insights">{page}</MainLayout>
);
