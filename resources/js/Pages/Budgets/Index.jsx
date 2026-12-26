
import { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Wallet,
    Utensils,
    Car,
    ShoppingBag,
    Receipt,
    Film,
    Heart,
    Home,
    GraduationCap,
    CircleDollarSign,
    AlertTriangle,
    CheckCircle2,
    TrendingUp,
    CalendarDays,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency, formatNumberDots, parseDigits } from '../../Utils/formatCurrency';

const iconOptions = [
    { name: 'Wallet', icon: Wallet },
    { name: 'Utensils', icon: Utensils },
    { name: 'Car', icon: Car },
    { name: 'ShoppingBag', icon: ShoppingBag },
    { name: 'Receipt', icon: Receipt },
    { name: 'Film', icon: Film },
    { name: 'Heart', icon: Heart },
    { name: 'Home', icon: Home },
    { name: 'GraduationCap', icon: GraduationCap },
    { name: 'CircleDollarSign', icon: CircleDollarSign },
];

const initialForm = {
    category_id: '',
    amount: '',
    period: 'monthly',
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
};

function BudgetIcon({ name }) {
    const selected = iconOptions.find((item) => item.name === name);
    const Icon = selected?.icon || Wallet;

    return <Icon size={21} />;
}

function ProgressBar({ percentage, color }) {
    const progress = Math.min(Math.max(Number(percentage) || 0, 0), 100);

    return (
        <div className="h-2.5 overflow-hidden rounded-full bg-[var(--app-border)]">
            <div
                className="h-full rounded-full transition-all duration-700"
                style={{
                    width: `${progress}%`,
                    backgroundColor: color,
                }}
            />
        </div>
    );
}

export default function Index({
    budgets = [],
    categories = [],
    summary = {},
    filters = {},
}) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingBudget, setEditingBudget] = useState(null);

    const {
        data,
        setData,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm({
        ...initialForm,
        month: filters.month || initialForm.month,
        year: filters.year || initialForm.year,
    });

    const filteredBudgets = useMemo(() => {
        return budgets.filter((budget) => {
            const categoryName = budget.category?.name || '';

            const matchesSearch = categoryName
                .toLowerCase()
                .includes(search.toLowerCase());

            const percentage =
                Number(budget.percentage) ||
                (Number(budget.amount) > 0
                    ? (Number(budget.spent || 0) / Number(budget.amount)) * 100
                    : 0);

            const matchesTab =
                activeTab === 'all' ||
                (activeTab === 'safe' && percentage < 80) ||
                (activeTab === 'warning' &&
                    percentage >= 80 &&
                    percentage < 100) ||
                (activeTab === 'over' && percentage >= 100);

            return matchesSearch && matchesTab;
        });
    }, [budgets, search, activeTab]);

    const totalBudget =
        Number(summary.total_budget) ||
        budgets.reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const totalSpent =
        Number(summary.total_spent) ||
        budgets.reduce((sum, item) => sum + Number(item.spent || 0), 0);

    const remaining = Math.max(totalBudget - totalSpent, 0);

    const openCreateModal = () => {
        setEditingBudget(null);
        clearErrors();
        reset();
        setData({
            ...initialForm,
            month: filters.month || initialForm.month,
            year: filters.year || initialForm.year,
        });
        setShowModal(true);
    };

    const openEditModal = (budget) => {
        setEditingBudget(budget);
        clearErrors();

        setData({
            category_id: String(budget.category_id || budget.category?.id || ''),
            amount: String(budget.amount || ''),
            period: budget.period || 'monthly',
            month: budget.month || initialForm.month,
            year: budget.year || initialForm.year,
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingBudget(null);
        reset();
        clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();

        const payload = {
            ...data,
            amount: parseDigits(data.amount),
        };

        if (editingBudget) {
            router.put(`/budgets/${editingBudget.id}`, payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        } else {
            router.post('/budgets', payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        }
    };

    const deleteBudget = (budget) => {
        const confirmed = window.confirm(
            `Hapus anggaran kategori ${budget.category?.name || ''}?`
        );

        if (!confirmed) return;

        router.delete(`/budgets/${budget.id}`, {
            preserveScroll: true,
        });
    };

    const applyFilters = (event) => {
        event.preventDefault();

        router.get(
            '/budgets',
            {
                month: data.month,
                year: data.year,
            },
            {
                preserveState: true,
                preserveScroll: true,
            }
        );
    };

    return (
        <>
            <Head title="Budgets" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Budgets
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Atur batas pengeluaran agar keuangan tetap
                            terkendali.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[var(--app-primary-hover)]"
                    >
                        <Plus size={18} />
                        Buat Anggaran
                    </button>
                </div>

                {/* Summary Cards */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Total Anggaran
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-[var(--app-text)]">
                                    {formatCurrency(totalBudget)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-600">
                                <Wallet size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Sudah Digunakan
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-rose-500">
                                    {formatCurrency(totalSpent)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-rose-500/10 p-3 text-rose-500">
                                <TrendingUp size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Sisa Anggaran
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-emerald-600">
                                    {formatCurrency(remaining)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                                <CheckCircle2 size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Jumlah Anggaran
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-[var(--app-text)]">
                                    {budgets.length}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600">
                                <CalendarDays size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Monthly Filter */}
                <form
                    onSubmit={applyFilters}
                    className="flex flex-col gap-3 rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 sm:flex-row sm:items-end"
                >
                    <div className="flex-1">
                        <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                            Bulan
                        </label>
                        <select
                            value={data.month}
                            onChange={(e) =>
                                setData('month', Number(e.target.value))
                            }
                            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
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
                            ].map((month, index) => (
                                <option key={month} value={index + 1}>
                                    {month}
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
                            value={data.year}
                            onChange={(e) =>
                                setData('year', Number(e.target.value))
                            }
                            min="2000"
                            max="2100"
                            className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                        />
                    </div>

                    <button
                        type="submit"
                        className="rounded-xl bg-[var(--app-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)]"
                    >
                        Terapkan
                    </button>
                </form>

                {/* Budget List */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="flex flex-col gap-4 border-b border-[var(--app-border)] p-5">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Daftar Anggaran
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Pantau pemakaian anggaran setiap kategori.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kategori..."
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)] lg:w-64"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'Semua' },
                                    { value: 'safe', label: 'Aman' },
                                    { value: 'warning', label: 'Hampir Habis' },
                                    { value: 'over', label: 'Melebihi' },
                                ].map((tab) => (
                                    <button
                                        key={tab.value}
                                        onClick={() => setActiveTab(tab.value)}
                                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                            activeTab === tab.value
                                                ? 'bg-[var(--app-primary)] text-white'
                                                : 'bg-[var(--app-bg)] text-[var(--app-muted)] hover:text-[var(--app-text)]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {filteredBudgets.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 p-5 xl:grid-cols-2">
                            {filteredBudgets.map((budget) => {
                                const amount = Number(budget.amount || 0);
                                const spent = Number(budget.spent || 0);

                                const percentage =
                                    Number(budget.percentage) ||
                                    (amount > 0 ? (spent / amount) * 100 : 0);

                                const safePercentage = Math.min(
                                    percentage,
                                    100
                                );

                                const isOver = percentage >= 100;
                                const isWarning =
                                    percentage >= 80 && percentage < 100;

                                const progressColor = isOver
                                    ? '#E15B64'
                                    : isWarning
                                      ? '#E8A23A'
                                      : '#0F9D70';

                                const categoryColor =
                                    budget.category?.color || '#0F9D8A';

                                return (
                                    <div
                                        key={budget.id}
                                        className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg)] p-5 transition hover:border-[var(--app-primary)]/50"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex items-center gap-3">
                                                <div
                                                    className="flex h-12 w-12 items-center justify-center rounded-xl"
                                                    style={{
                                                        backgroundColor: `${categoryColor}18`,
                                                        color: categoryColor,
                                                    }}
                                                >
                                                    <BudgetIcon
                                                        name={
                                                            budget.category
                                                                ?.icon
                                                        }
                                                    />
                                                </div>

                                                <div>
                                                    <h3 className="font-bold text-[var(--app-text)]">
                                                        {budget.category?.name ||
                                                            'Kategori'}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                        {budget.period ===
                                                        'yearly'
                                                            ? 'Anggaran Tahunan'
                                                            : 'Anggaran Bulanan'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex gap-1">
                                                <button
                                                    onClick={() =>
                                                        openEditModal(budget)
                                                    }
                                                    title="Edit"
                                                    className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-teal-500/10 hover:text-[var(--app-primary)]"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        deleteBudget(budget)
                                                    }
                                                    title="Hapus"
                                                    className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-rose-500/10 hover:text-rose-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex items-end justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-[var(--app-muted)]">
                                                    Sudah digunakan
                                                </p>
                                                <p className="mt-1 text-lg font-bold text-[var(--app-text)]">
                                                    {formatCurrency(spent)}
                                                </p>
                                            </div>

                                            <p
                                                className={`text-sm font-bold ${
                                                    isOver
                                                        ? 'text-rose-500'
                                                        : isWarning
                                                          ? 'text-amber-500'
                                                          : 'text-emerald-600'
                                                }`}
                                            >
                                                {percentage.toFixed(0)}%
                                            </p>
                                        </div>

                                        <div className="mt-3">
                                            <ProgressBar
                                                percentage={safePercentage}
                                                color={progressColor}
                                            />
                                        </div>

                                        <div className="mt-3 flex items-center justify-between gap-3 text-xs">
                                            <span className="text-[var(--app-muted)]">
                                                Anggaran:{' '}
                                                {formatCurrency(amount)}
                                            </span>

                                            <span
                                                className={`font-semibold ${
                                                    isOver
                                                        ? 'text-rose-500'
                                                        : 'text-emerald-600'
                                                }`}
                                            >
                                                {isOver
                                                    ? `Lebih ${formatCurrency(spent - amount)}`
                                                    : `Sisa ${formatCurrency(amount - spent)}`}
                                            </span>
                                        </div>

                                        {isOver && (
                                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-rose-500/10 p-3 text-xs font-medium text-rose-500">
                                                <AlertTriangle size={16} />
                                                Pengeluaran telah melewati
                                                batas anggaran.
                                            </div>
                                        )}

                                        {isWarning && (
                                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-amber-500/10 p-3 text-xs font-medium text-amber-600">
                                                <AlertTriangle size={16} />
                                                Penggunaan anggaran hampir
                                                mencapai batas.
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <Wallet size={32} />
                            </div>

                            <h3 className="font-semibold text-[var(--app-text)]">
                                Belum ada anggaran
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                Buat anggaran untuk mulai mengontrol
                                pengeluaranmu.
                            </p>

                            <button
                                onClick={openCreateModal}
                                className="mt-5 text-sm font-semibold text-[var(--app-primary)] hover:underline"
                            >
                                + Buat anggaran pertama
                            </button>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="my-auto w-full max-w-lg rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--app-border)] p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--app-text)]">
                                    {editingBudget
                                        ? 'Edit Anggaran'
                                        : 'Buat Anggaran'}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Tentukan batas pengeluaran kategori.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-[var(--app-muted)] hover:bg-[var(--app-bg)]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-5 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Kategori Pengeluaran
                                </label>

                                <select
                                    value={data.category_id}
                                    onChange={(e) =>
                                        setData('category_id', e.target.value)
                                    }
                                    required
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                >
                                    <option value="">
                                        Pilih kategori
                                    </option>

                                    {categories
                                        .filter(
                                            (category) =>
                                                category.type === 'expense'
                                        )
                                        .map((category) => (
                                            <option
                                                key={category.id}
                                                value={category.id}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                </select>

                                {errors.category_id && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.category_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Batas Anggaran
                                </label>

                                <div className="flex items-center rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 focus-within:border-[var(--app-primary)]">
                                    <span className="text-sm font-semibold text-[var(--app-muted)]">
                                        Rp
                                    </span>

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={formatNumberDots(data.amount)}
                                        onChange={(e) =>
                                            setData(
                                                'amount',
                                                parseDigits(e.target.value)
                                            )
                                        }
                                        placeholder="1.000.000"
                                        required
                                        className="w-full bg-transparent px-3 py-3 text-sm text-[var(--app-text)] outline-none"
                                    />
                                </div>

                                {errors.amount && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Periode
                                </label>

                                <select
                                    value={data.period}
                                    onChange={(e) =>
                                        setData('period', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                >
                                    <option value="monthly">
                                        Bulanan
                                    </option>
                                    <option value="yearly">
                                        Tahunan
                                    </option>
                                </select>

                                {errors.period && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.period}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Bulan
                                    </label>

                                    <select
                                        value={data.month}
                                        onChange={(e) =>
                                            setData(
                                                'month',
                                                Number(e.target.value)
                                            )
                                        }
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    >
                                        {Array.from(
                                            { length: 12 },
                                            (_, index) => index + 1
                                        ).map((month) => (
                                            <option
                                                key={month}
                                                value={month}
                                            >
                                                {new Date(
                                                    2000,
                                                    month - 1
                                                ).toLocaleString('id-ID', {
                                                    month: 'long',
                                                })}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Tahun
                                    </label>

                                    <input
                                        type="number"
                                        min="2000"
                                        max="2100"
                                        value={data.year}
                                        onChange={(e) =>
                                            setData(
                                                'year',
                                                Number(e.target.value)
                                            )
                                        }
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--app-border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--app-border)] px-5 py-3 text-sm font-semibold text-[var(--app-muted)] hover:bg-[var(--app-bg)]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[var(--app-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)] disabled:opacity-60"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : editingBudget
                                          ? 'Simpan Perubahan'
                                          : 'Buat Anggaran'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Budgets">{page}</MainLayout>
);
