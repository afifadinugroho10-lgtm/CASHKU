import { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Repeat,
    CalendarDays,
    CheckCircle2,
    PauseCircle,
    PlayCircle,
    ArrowUpCircle,
    ArrowDownCircle,
    RefreshCw,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import {
    formatCurrency,
    formatNumberDots,
    parseDigits,
} from '../../Utils/formatCurrency';

const WEEKLY_TO_MONTHLY = 52 / 12;

const initialForm = {
    title: '',
    type: 'expense',
    amount: '',
    frequency: 'monthly',
    start_date: '',
    next_date: '',
    end_date: '',
    wallet_id: '',
    category_id: '',
    description: '',
    is_active: true,
};

const frequencies = [
    { value: 'daily', label: 'Setiap Hari' },
    { value: 'weekly', label: 'Setiap Minggu' },
    { value: 'monthly', label: 'Setiap Bulan' },
    { value: 'yearly', label: 'Setiap Tahun' },
];

function SummaryCard({ title, value, icon: Icon, color, bg, suffix = '' }) {
    return (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-[var(--app-muted)]">{title}</p>
                    <h2 className={`mt-2 text-xl font-bold ${color}`}>
                        {value}
                        {suffix}
                    </h2>
                </div>
                <div className={`rounded-xl p-3 ${bg}`}>
                    <Icon size={22} />
                </div>
            </div>
        </div>
    );
}

export default function Index({
    recurringTransactions = [],
    wallets = [],
    categories = [],
    summary = {},
}) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingItem, setEditingItem] = useState(null);

    const {
        data,
        setData,
        transform,
        post,
        put,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm(initialForm);

    const filteredItems = useMemo(() => {
        return recurringTransactions.filter((item) => {
            const matchesSearch = (
                `${item.title || ''} ${item.category?.name || ''}`
            )
                .toLowerCase()
                .includes(search.toLowerCase());

            const matchesTab =
                activeTab === 'all' ||
                (activeTab === 'active' && item.is_active) ||
                (activeTab === 'paused' && !item.is_active) ||
                (activeTab === 'income' && item.type === 'income') ||
                (activeTab === 'expense' && item.type === 'expense');

            return matchesSearch && matchesTab;
        });
    }, [recurringTransactions, search, activeTab]);

    const openCreateModal = () => {
        setEditingItem(null);
        reset();
        clearErrors();
        setData(initialForm);
        setShowModal(true);
    };

    const openEditModal = (item) => {
        setEditingItem(item);
        clearErrors();

        setData({
            title: item.title || '',
            type: item.type || 'expense',
            amount: String(item.amount || ''),
            frequency: item.frequency || 'monthly',
            start_date: item.start_date || '',
            next_date: item.next_date || '',
            end_date: item.end_date || '',
            wallet_id: item.wallet_id ? String(item.wallet_id) : '',
            category_id: item.category_id ? String(item.category_id) : '',
            description: item.description || '',
            is_active: Boolean(item.is_active),
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingItem(null);
        reset();
        clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();

        transform((current) => ({
            ...current,
            amount: parseDigits(current.amount),
            end_date: current.end_date || null,
            wallet_id: current.wallet_id || null,
            category_id: current.category_id || null,
        }));

        if (editingItem) {
            put(`/recurring/${editingItem.id}`, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        } else {
            post('/recurring', {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        }
    };

    const deleteItem = (item) => {
        if (!window.confirm(`Hapus transaksi rutin "${item.title}"?`)) return;

        router.delete(`/recurring/${item.id}`, {
            preserveScroll: true,
        });
    };

    const toggleStatus = (item) => {
        router.patch(
            `/recurring/${item.id}/status`,
            { is_active: !item.is_active },
            { preserveScroll: true }
        );
    };

    const activeCount = recurringTransactions.filter(
        (item) => item.is_active
    ).length;

    const pausedCount = recurringTransactions.filter(
        (item) => !item.is_active
    ).length;

    const calcMonthlyTotal = (type) =>
        recurringTransactions
            .filter((item) => item.is_active && item.type === type)
            .reduce((sum, item) => {
                const amount = Number(item.amount || 0);

                if (item.frequency === 'daily') return sum + amount * 30;
                if (item.frequency === 'weekly') {
                    return sum + amount * WEEKLY_TO_MONTHLY;
                }
                if (item.frequency === 'yearly') return sum + amount / 12;

                return sum + amount;
            }, 0);

    const monthlyIncome =
        summary.monthly_income !== undefined && summary.monthly_income !== null
            ? Number(summary.monthly_income)
            : calcMonthlyTotal('income');

    const monthlyExpense =
        summary.monthly_expense !== undefined && summary.monthly_expense !== null
            ? Number(summary.monthly_expense)
            : calcMonthlyTotal('expense');

    const getFrequencyLabel = (frequency) => {
        return (
            frequencies.find((item) => item.value === frequency)?.label ||
            frequency
        );
    };

    const formatDate = (date) => {
        if (!date) return 'Belum ditentukan';

        return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
            day: 'numeric',
            month: 'long',
            year: 'numeric',
        });
    };

    return (
        <>
            <Head title="Recurring Transactions" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Recurring Transactions
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Atur pemasukan dan pengeluaran yang berulang.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)]"
                    >
                        <Plus size={18} />
                        Tambah Transaksi Rutin
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                        title="Pemasukan Rutin / Bulan"
                        value={formatCurrency(monthlyIncome)}
                        icon={ArrowDownCircle}
                        color="text-emerald-600"
                        bg="bg-emerald-500/10 text-emerald-600"
                    />
                    <SummaryCard
                        title="Pengeluaran Rutin / Bulan"
                        value={formatCurrency(monthlyExpense)}
                        icon={ArrowUpCircle}
                        color="text-rose-500"
                        bg="bg-rose-500/10 text-rose-500"
                    />
                    <SummaryCard
                        title="Transaksi Aktif"
                        value={activeCount}
                        icon={CheckCircle2}
                        color="text-[var(--app-primary)]"
                        bg="bg-teal-500/10 text-teal-600"
                    />
                    <SummaryCard
                        title="Transaksi Dijeda"
                        value={pausedCount}
                        icon={PauseCircle}
                        color="text-amber-600"
                        bg="bg-amber-500/10 text-amber-600"
                    />
                </div>

                {/* List */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="space-y-4 border-b border-[var(--app-border)] p-5">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Daftar Transaksi Rutin
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Atur jadwal dan status transaksi rutinmu.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                />
                                <input
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari transaksi rutin..."
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'Semua' },
                                    { value: 'active', label: 'Aktif' },
                                    { value: 'paused', label: 'Dijeda' },
                                    { value: 'income', label: 'Pemasukan' },
                                    { value: 'expense', label: 'Pengeluaran' },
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

                    {filteredItems.length > 0 ? (
                        <div className="divide-y divide-[var(--app-border)]">
                            {filteredItems.map((item) => (
                                <div
                                    key={item.id}
                                    className="flex flex-col justify-between gap-4 p-5 transition hover:bg-[var(--app-bg)]/60 lg:flex-row lg:items-center"
                                >
                                    <div className="flex min-w-0 items-start gap-3">
                                        <div
                                            className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                                                item.type === 'income'
                                                    ? 'bg-emerald-500/10 text-emerald-600'
                                                    : 'bg-rose-500/10 text-rose-500'
                                            }`}
                                        >
                                            {item.type === 'income' ? (
                                                <ArrowDownCircle size={23} />
                                            ) : (
                                                <ArrowUpCircle size={23} />
                                            )}
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="font-bold text-[var(--app-text)]">
                                                {item.title}
                                            </h3>
                                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                {item.category?.name ||
                                                    'Tanpa kategori'}
                                                {' · '}
                                                {item.wallet?.name ||
                                                    'Tanpa dompet'}
                                            </p>

                                            <div className="mt-2 flex flex-wrap gap-2">
                                                <span className="rounded-full bg-[var(--app-primary)]/10 px-2.5 py-1 text-[10px] font-bold text-[var(--app-primary)]">
                                                    {getFrequencyLabel(
                                                        item.frequency
                                                    )}
                                                </span>

                                                <span
                                                    className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                                        item.is_active
                                                            ? 'bg-emerald-500/10 text-emerald-600'
                                                            : 'bg-amber-500/10 text-amber-600'
                                                    }`}
                                                >
                                                    {item.is_active
                                                        ? 'AKTIF'
                                                        : 'DIJEDA'}
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between lg:min-w-[390px]">
                                        <div>
                                            <p
                                                className={`text-lg font-bold ${
                                                    item.type === 'income'
                                                        ? 'text-emerald-600'
                                                        : 'text-rose-500'
                                                }`}
                                            >
                                                {item.type === 'income'
                                                    ? '+'
                                                    : '-'}
                                                {formatCurrency(item.amount)}
                                            </p>
                                            <p className="mt-1 flex items-center gap-1 text-xs text-[var(--app-muted)]">
                                                <CalendarDays size={13} />
                                                Berikutnya:{' '}
                                                {formatDate(item.next_date)}
                                            </p>
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                onClick={() =>
                                                    toggleStatus(item)
                                                }
                                                className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
                                                title={
                                                    item.is_active
                                                        ? 'Jeda'
                                                        : 'Aktifkan'
                                                }
                                            >
                                                {item.is_active ? (
                                                    <PauseCircle size={16} />
                                                ) : (
                                                    <PlayCircle size={16} />
                                                )}
                                            </button>

                                            <button
                                                onClick={() =>
                                                    openEditModal(item)
                                                }
                                                className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
                                                title="Edit"
                                            >
                                                <Pencil size={16} />
                                            </button>

                                            <button
                                                onClick={() =>
                                                    deleteItem(item)
                                                }
                                                className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-rose-500"
                                                title="Hapus"
                                            >
                                                <Trash2 size={16} />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <Repeat size={32} />
                            </div>
                            <h3 className="font-semibold text-[var(--app-text)]">
                                Belum ada transaksi rutin
                            </h3>
                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                Tambahkan transaksi yang dilakukan secara
                                berkala agar lebih mudah dipantau.
                            </p>
                            <button
                                onClick={openCreateModal}
                                className="mt-5 text-sm font-semibold text-[var(--app-primary)] hover:underline"
                            >
                                + Tambah transaksi rutin
                            </button>
                        </div>
                    )}
                </div>

                {/* Information */}
                <div className="flex items-start gap-3 rounded-2xl border border-[var(--app-primary)]/20 bg-[var(--app-primary)]/5 p-4">
                    <RefreshCw
                        size={20}
                        className="mt-0.5 shrink-0 text-[var(--app-primary)]"
                    />
                    <div>
                        <h3 className="text-sm font-semibold text-[var(--app-text)]">
                            Informasi transaksi berulang
                        </h3>
                        <p className="mt-1 text-xs leading-relaxed text-[var(--app-muted)]">
                            Jadwal yang aktif akan diproses otomatis oleh
                            scheduler backend CASHKU untuk mencatat transaksi
                            baru ke riwayat keuangan dan memperbarui tanggal
                            berikutnya.
                        </p>
                    </div>
                </div>
            </div>

            {/* Create / Edit Modal */}
            {showModal && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closeModal();
                    }}
                >
                    <div className="my-auto w-full max-w-xl rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--app-border)] p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--app-text)]">
                                    {editingItem
                                        ? 'Edit Transaksi Rutin'
                                        : 'Tambah Transaksi Rutin'}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Tentukan nominal dan jadwal transaksi.
                                </p>
                            </div>
                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-[var(--app-muted)] hover:bg-[var(--app-bg)]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-4 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nama Transaksi
                                </label>
                                <input
                                    value={data.title}
                                    onChange={(e) =>
                                        setData('title', e.target.value)
                                    }
                                    required
                                    placeholder="Contoh: Tagihan Internet"
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
                                {errors.title && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setData('type', 'income')}
                                    className={`rounded-xl border p-3 text-sm font-semibold ${
                                        data.type === 'income'
                                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                                            : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                    }`}
                                >
                                    <ArrowDownCircle
                                        size={19}
                                        className="mx-auto mb-1"
                                    />
                                    Pemasukan
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setData('type', 'expense')}
                                    className={`rounded-xl border p-3 text-sm font-semibold ${
                                        data.type === 'expense'
                                            ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                                            : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                    }`}
                                >
                                    <ArrowUpCircle
                                        size={19}
                                        className="mx-auto mb-1"
                                    />
                                    Pengeluaran
                                </button>
                            </div>
                            {errors.type && (
                                <p className="text-xs text-rose-500">
                                    {errors.type}
                                </p>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nominal
                                </label>
                                <div className="flex items-center rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 focus-within:border-[var(--app-primary)]">
                                    <span className="text-sm font-semibold text-[var(--app-muted)]">
                                        Rp
                                    </span>
                                    <input
                                        value={formatNumberDots(data.amount)}
                                        onChange={(e) =>
                                            setData(
                                                'amount',
                                                parseDigits(e.target.value)
                                            )
                                        }
                                        inputMode="numeric"
                                        required
                                        placeholder="100.000"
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
                                    Frekuensi
                                </label>
                                <select
                                    value={data.frequency}
                                    onChange={(e) =>
                                        setData('frequency', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                >
                                    {frequencies.map((frequency) => (
                                        <option
                                            key={frequency.value}
                                            value={frequency.value}
                                        >
                                            {frequency.label}
                                        </option>
                                    ))}
                                </select>
                                {errors.frequency && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.frequency}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Tanggal Mulai
                                    </label>
                                    <input
                                        type="date"
                                        value={data.start_date}
                                        onChange={(e) =>
                                            setData(
                                                'start_date',
                                                e.target.value
                                            )
                                        }
                                        required
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    />
                                    {errors.start_date && (
                                        <p className="mt-1 text-xs text-rose-500">
                                            {errors.start_date}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Jadwal Berikutnya
                                    </label>
                                    <input
                                        type="date"
                                        value={data.next_date}
                                        onChange={(e) =>
                                            setData(
                                                'next_date',
                                                e.target.value
                                            )
                                        }
                                        required
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    />
                                    {errors.next_date && (
                                        <p className="mt-1 text-xs text-rose-500">
                                            {errors.next_date}
                                        </p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Tanggal Berakhir (Opsional)
                                </label>
                                <input
                                    type="date"
                                    value={data.end_date}
                                    onChange={(e) =>
                                        setData('end_date', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
                                {errors.end_date && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.end_date}
                                    </p>
                                )}
                            </div>

                            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Dompet
                                    </label>
                                    <select
                                        value={data.wallet_id}
                                        onChange={(e) =>
                                            setData(
                                                'wallet_id',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    >
                                        <option value="">Pilih Dompet</option>
                                        {wallets.map((wallet) => (
                                            <option
                                                key={wallet.id}
                                                value={wallet.id}
                                            >
                                                {wallet.name}
                                            </option>
                                        ))}
                                    </select>
                                    {errors.wallet_id && (
                                        <p className="mt-1 text-xs text-rose-500">
                                            {errors.wallet_id}
                                        </p>
                                    )}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                        Kategori
                                    </label>
                                    <select
                                        value={data.category_id}
                                        onChange={(e) =>
                                            setData(
                                                'category_id',
                                                e.target.value
                                            )
                                        }
                                        className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                    >
                                        <option value="">
                                            Pilih Kategori
                                        </option>
                                        {categories
                                            .filter(
                                                (category) =>
                                                    category.type === data.type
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
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Deskripsi (Opsional)
                                </label>
                                <textarea
                                    value={data.description}
                                    onChange={(e) =>
                                        setData(
                                            'description',
                                            e.target.value
                                        )
                                    }
                                    rows={2}
                                    placeholder="Keterangan tambahan..."
                                    className="w-full resize-none rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
                                {errors.description && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.description}
                                    </p>
                                )}
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--app-border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--app-border)] px-5 py-3 text-sm font-semibold text-[var(--app-muted)]"
                                >
                                    Batal
                                </button>
                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[var(--app-primary)] px-6 py-3 text-sm font-semibold text-white hover:bg-[var(--app-primary-hover)] disabled:opacity-60"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : editingItem
                                          ? 'Simpan Perubahan'
                                          : 'Tambah Transaksi'}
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
    <MainLayout title="Recurring Transactions">{page}</MainLayout>
);