import { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    ArrowDownLeft,
    ArrowUpRight,
    Wallet,
    CalendarDays,
    CheckCircle2,
    AlertTriangle,
    HandCoins,
    UserRound,
    Clock,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import {
    formatCurrency,
    formatNumberDots,
    parseDigits,
} from '../../Utils/formatCurrency';

const today = () => {
    const date = new Date();
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
};

const initialForm = {
    type: 'debt',
    person_name: '',
    title: '',
    amount: '',
    due_date: '',
    description: '',
};

function SummaryCard({ title, value, icon: Icon, color, bg, isCurrency = true }) {
    return (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
            <div className="flex items-center justify-between gap-3">
                <div>
                    <p className="text-sm text-[var(--app-muted)]">{title}</p>
                    <h2 className={`mt-2 text-xl font-bold ${color}`}>
                        {isCurrency ? formatCurrency(value) : value}
                    </h2>
                </div>

                <div className={`rounded-xl p-3 ${bg}`}>
                    <Icon size={23} />
                </div>
            </div>
        </div>
    );
}

function formatDate(date) {
    if (!date) return '-';

    return new Date(`${date}T00:00:00`).toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
    });
}

export default function Index({ debts = [], summary = {}, wallets = [] }) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [showPaymentModal, setShowPaymentModal] = useState(false);
    const [editingDebt, setEditingDebt] = useState(null);
    const [selectedDebt, setSelectedDebt] = useState(null);
    const [paymentErrors, setPaymentErrors] = useState({});

    const [paymentForm, setPaymentForm] = useState({
        wallet_id: '',
        amount: '',
        payment_date: today(),
        description: '',
    });

    const {
        data,
        setData,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm(initialForm);

    const filteredDebts = useMemo(() => {
        return debts.filter((debt) => {
            const matchesSearch = (
                `${debt.person_name || ''} ${debt.title || ''}`
            ).toLowerCase().includes(search.toLowerCase());

            const remaining = Number(
                debt.remaining_amount ??
                (Number(debt.amount || 0) - Number(debt.paid_amount || 0))
            );

            const isPaid = remaining <= 0;
            const isOverdue =
                debt.due_date &&
                debt.due_date < today() &&
                !isPaid;

            const matchesTab =
                activeTab === 'all' ||
                (activeTab === 'debt' && debt.type === 'debt') ||
                (activeTab === 'receivable' && debt.type === 'receivable') ||
                (activeTab === 'unpaid' && !isPaid) ||
                (activeTab === 'paid' && isPaid) ||
                (activeTab === 'overdue' && isOverdue);

            return matchesSearch && matchesTab;
        });
    }, [debts, search, activeTab]);

    const openCreateModal = () => {
        setEditingDebt(null);
        reset();
        clearErrors();
        setData(initialForm);
        setShowModal(true);
    };

    const openEditModal = (debt) => {
        setEditingDebt(debt);
        clearErrors();

        setData({
            type: debt.type || 'debt',
            person_name: debt.person_name || '',
            title: debt.title || '',
            amount: String(debt.amount || ''),
            due_date: debt.due_date || '',
            description: debt.description || '',
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingDebt(null);
        reset();
        clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();

        const payload = {
            ...data,
            amount: parseDigits(data.amount),
        };

        if (editingDebt) {
            router.put(`/debts/${editingDebt.id}`, payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        } else {
            router.post('/debts', payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        }
    };

    const deleteDebt = (debt) => {
        if (!window.confirm(`Hapus catatan "${debt.title}" beserta riwayat pembayarannya?`)) {
            return;
        }

        router.delete(`/debts/${debt.id}`, {
            preserveScroll: true,
        });
    };

    const openPaymentModal = (debt) => {
        setSelectedDebt(debt);
        setPaymentErrors({});

        setPaymentForm({
            wallet_id: wallets.length > 0 ? String(wallets[0].id) : '',
            amount: '',
            payment_date: today(),
            description: '',
        });

        setShowPaymentModal(true);
    };

    const closePaymentModal = () => {
        setShowPaymentModal(false);
        setSelectedDebt(null);
        setPaymentErrors({});

        setPaymentForm({
            wallet_id: '',
            amount: '',
            payment_date: today(),
            description: '',
        });
    };

    const submitPayment = (event) => {
        event.preventDefault();

        if (!selectedDebt) return;

        setPaymentErrors({});

        router.post(
            `/debts/${selectedDebt.id}/payments`,
            {
                wallet_id: paymentForm.wallet_id,
                amount: parseDigits(paymentForm.amount),
                payment_date: paymentForm.payment_date,
                description: paymentForm.description,
            },
            {
                preserveScroll: true,
                onSuccess: closePaymentModal,
                onError: (errors) => {
                    setPaymentErrors(errors);
                },
            }
        );
    };

    const totalDebt = Number(summary.total_debt ?? 0);
    const totalReceivable = Number(summary.total_receivable ?? 0);
    const totalPaid = Number(summary.total_paid ?? 0);

    const overdueCount = debts.filter((debt) => {
        const remaining = Number(
            debt.remaining_amount ??
            (Number(debt.amount || 0) - Number(debt.paid_amount || 0))
        );

        return debt.due_date && debt.due_date < today() && remaining > 0;
    }).length;

    return (
        <>
            <Head title="Debt Management" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Debt Management
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Kelola catatan utang dan piutangmu dengan mudah.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)]"
                    >
                        <Plus size={18} />
                        Tambah Catatan
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <SummaryCard
                        title="Total Utang"
                        value={totalDebt}
                        icon={ArrowUpRight}
                        color="text-rose-500"
                        bg="bg-rose-500/10 text-rose-500"
                    />

                    <SummaryCard
                        title="Total Piutang"
                        value={totalReceivable}
                        icon={ArrowDownLeft}
                        color="text-emerald-600"
                        bg="bg-emerald-500/10 text-emerald-600"
                    />

                    <SummaryCard
                        title="Total Sudah Dibayar"
                        value={totalPaid}
                        icon={Wallet}
                        color="text-[var(--app-primary)]"
                        bg="bg-teal-500/10 text-teal-600"
                    />

                    <SummaryCard
                        title="Jatuh Tempo"
                        value={overdueCount}
                        icon={AlertTriangle}
                        color="text-amber-600"
                        bg="bg-amber-500/10 text-amber-600"
                        isCurrency={false}
                    />
                </div>

                {/* List */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="space-y-4 border-b border-[var(--app-border)] p-5">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Daftar Utang & Piutang
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Pantau status pembayaran setiap catatan.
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
                                    placeholder="Cari nama atau catatan..."
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'Semua' },
                                    { value: 'debt', label: 'Utang' },
                                    { value: 'receivable', label: 'Piutang' },
                                    { value: 'unpaid', label: 'Belum Lunas' },
                                    { value: 'paid', label: 'Lunas' },
                                    { value: 'overdue', label: 'Jatuh Tempo' },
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

                    {filteredDebts.length > 0 ? (
                        <div className="divide-y divide-[var(--app-border)]">
                            {filteredDebts.map((debt) => {
                                const amount = Number(debt.amount || 0);
                                const paid = Number(debt.paid_amount || 0);
                                const remaining = Number(
                                    debt.remaining_amount ?? Math.max(amount - paid, 0)
                                );

                                const percentage =
                                    amount > 0 ? (paid / amount) * 100 : 0;

                                const isPaid = remaining <= 0;
                                const isOverdue =
                                    debt.due_date &&
                                    debt.due_date < today() &&
                                    !isPaid;

                                const payments = debt.payments || [];

                                return (
                                    <div
                                        key={debt.id}
                                        className="p-5 transition hover:bg-[var(--app-bg)]/60"
                                    >
                                        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                                            <div className="flex min-w-0 items-start gap-3">
                                                <div
                                                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${
                                                        debt.type === 'debt'
                                                            ? 'bg-rose-500/10 text-rose-500'
                                                            : 'bg-emerald-500/10 text-emerald-600'
                                                    }`}
                                                >
                                                    {debt.type === 'debt' ? (
                                                        <ArrowUpRight size={22} />
                                                    ) : (
                                                        <ArrowDownLeft size={22} />
                                                    )}
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="font-bold text-[var(--app-text)]">
                                                        {debt.title}
                                                    </h3>

                                                    <p className="mt-1 flex items-center gap-1 text-xs text-[var(--app-muted)]">
                                                        <UserRound size={13} />
                                                        {debt.person_name}
                                                    </p>

                                                    <div className="mt-2 flex flex-wrap gap-2">
                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                                                debt.type === 'debt'
                                                                    ? 'bg-rose-500/10 text-rose-500'
                                                                    : 'bg-emerald-500/10 text-emerald-600'
                                                            }`}
                                                        >
                                                            {debt.type === 'debt' ? 'UTANG' : 'PIUTANG'}
                                                        </span>

                                                        <span
                                                            className={`rounded-full px-2.5 py-1 text-[10px] font-bold ${
                                                                isPaid
                                                                    ? 'bg-emerald-500/10 text-emerald-600'
                                                                    : isOverdue
                                                                        ? 'bg-rose-500/10 text-rose-500'
                                                                        : 'bg-amber-500/10 text-amber-600'
                                                            }`}
                                                        >
                                                            {isPaid
                                                                ? 'LUNAS'
                                                                : isOverdue
                                                                    ? 'JATUH TEMPO'
                                                                    : 'BELUM LUNAS'}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:min-w-[430px]">
                                                <div>
                                                    <p className="text-xs text-[var(--app-muted)]">
                                                        Nominal
                                                    </p>
                                                    <p className="mt-1 text-sm font-bold text-[var(--app-text)]">
                                                        {formatCurrency(amount)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-[var(--app-muted)]">
                                                        Sudah Dibayar
                                                    </p>
                                                    <p className="mt-1 text-sm font-semibold text-emerald-600">
                                                        {formatCurrency(paid)}
                                                    </p>
                                                </div>

                                                <div>
                                                    <p className="text-xs text-[var(--app-muted)]">
                                                        Sisa
                                                    </p>
                                                    <p className="mt-1 text-sm font-bold text-rose-500">
                                                        {formatCurrency(remaining)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Progress */}
                                        <div className="mt-5">
                                            <div className="mb-2 flex items-center justify-between text-xs">
                                                <span className="text-[var(--app-muted)]">
                                                    Progres pembayaran
                                                </span>
                                                <span className="font-semibold text-[var(--app-text)]">
                                                    {Math.min(percentage, 100).toFixed(0)}%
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
                                        </div>

                                        {/* Due date and actions */}
                                        <div className="mt-4 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                                            <div className="flex items-center gap-2 text-xs text-[var(--app-muted)]">
                                                <CalendarDays size={14} />
                                                Jatuh tempo: {formatDate(debt.due_date)}
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {!isPaid && (
                                                    <button
                                                        onClick={() => openPaymentModal(debt)}
                                                        disabled={wallets.length === 0}
                                                        title={
                                                            wallets.length === 0
                                                                ? 'Tambahkan dompet aktif terlebih dahulu'
                                                                : 'Catat pembayaran'
                                                        }
                                                        className="flex items-center gap-2 rounded-lg bg-[var(--app-primary)] px-3 py-2 text-xs font-semibold text-white transition hover:bg-[var(--app-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                                                    >
                                                        <HandCoins size={15} />
                                                        Catat Pembayaran
                                                    </button>
                                                )}

                                                <button
                                                    onClick={() => openEditModal(debt)}
                                                    className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
                                                    title="Edit"
                                                >
                                                    <Pencil size={15} />
                                                </button>

                                                <button
                                                    onClick={() => deleteDebt(debt)}
                                                    className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-rose-500"
                                                    title="Hapus"
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </div>

                                        {/* Payment History */}
                                        <div className="mt-5 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-4">
                                            <div className="mb-3 flex items-center justify-between">
                                                <h4 className="flex items-center gap-2 text-sm font-semibold text-[var(--app-text)]">
                                                    <Clock size={16} />
                                                    Riwayat Pembayaran
                                                </h4>

                                                <span className="rounded-full bg-[var(--app-card)] px-2.5 py-1 text-xs text-[var(--app-muted)]">
                                                    {payments.length} transaksi
                                                </span>
                                            </div>

                                            {payments.length > 0 ? (
                                                <div className="space-y-3">
                                                    {payments.map((payment) => (
                                                        <div
                                                            key={payment.id}
                                                            className="flex flex-col justify-between gap-2 border-b border-[var(--app-border)] pb-3 last:border-0 last:pb-0 sm:flex-row sm:items-center"
                                                        >
                                                            <div>
                                                                <p className="text-sm font-semibold text-emerald-600">
                                                                    {formatCurrency(payment.amount)}
                                                                </p>

                                                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                                    {formatDate(payment.payment_date)}
                                                                    {payment.wallet
                                                                        ? ` • ${payment.wallet}`
                                                                        : ''}
                                                                </p>

                                                                {payment.description && (
                                                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                                        {payment.description}
                                                                    </p>
                                                                )}
                                                            </div>

                                                            <div className="flex items-center gap-1 text-xs text-emerald-600">
                                                                <CheckCircle2 size={14} />
                                                                Tercatat
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="py-2 text-center text-xs text-[var(--app-muted)]">
                                                    Belum ada riwayat pembayaran.
                                                </p>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <HandCoins size={32} />
                            </div>

                            <h3 className="font-semibold text-[var(--app-text)]">
                                Belum ada catatan
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                Tambahkan catatan utang atau piutang untuk mulai mengelolanya.
                            </p>

                            <button
                                onClick={openCreateModal}
                                className="mt-5 text-sm font-semibold text-[var(--app-primary)] hover:underline"
                            >
                                + Tambah catatan pertama
                            </button>
                        </div>
                    )}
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
                    <div className="my-auto w-full max-w-lg rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-2xl">
                        <div className="flex items-center justify-between border-b border-[var(--app-border)] p-5">
                            <div>
                                <h2 className="text-lg font-bold text-[var(--app-text)]">
                                    {editingDebt ? 'Edit Catatan' : 'Tambah Catatan'}
                                </h2>

                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Lengkapi informasi utang atau piutang.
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
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setData('type', 'debt')}
                                    className={`rounded-xl border p-3 text-sm font-semibold transition ${
                                        data.type === 'debt'
                                            ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                                            : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                    }`}
                                >
                                    <ArrowUpRight size={18} className="mx-auto mb-1" />
                                    Utang
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setData('type', 'receivable')}
                                    className={`rounded-xl border p-3 text-sm font-semibold transition ${
                                        data.type === 'receivable'
                                            ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                                            : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                    }`}
                                >
                                    <ArrowDownLeft size={18} className="mx-auto mb-1" />
                                    Piutang
                                </button>
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nama Orang / Pihak
                                </label>

                                <input
                                    value={data.person_name}
                                    onChange={(e) => setData('person_name', e.target.value)}
                                    required
                                    placeholder="Nama orang atau pihak terkait"
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {errors.person_name && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.person_name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Keterangan
                                </label>

                                <input
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    required
                                    placeholder="Contoh: Pinjaman pribadi"
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {errors.title && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.title}
                                    </p>
                                )}
                            </div>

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
                                        onChange={(e) => setData('amount', parseDigits(e.target.value))}
                                        inputMode="numeric"
                                        required
                                        placeholder="1.000.000"
                                        className="w-full bg-transparent px-3 py-3 text-sm text-[var(--app-text)] outline-none"
                                    />
                                </div>

                                {errors.amount && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.amount}
                                    </p>
                                )}
                            </div>

                            {editingDebt && (
                                <div className="rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-3">
                                    <p className="text-xs text-[var(--app-muted)]">
                                        Sudah dibayar
                                    </p>
                                    <p className="mt-1 font-semibold text-emerald-600">
                                        {formatCurrency(editingDebt.paid_amount || 0)}
                                    </p>
                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                        Pembayaran dikelola melalui riwayat pembayaran, bukan diubah dari form edit.
                                    </p>
                                </div>
                            )}

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Tanggal Jatuh Tempo
                                </label>

                                <input
                                    type="date"
                                    value={data.due_date}
                                    onChange={(e) => setData('due_date', e.target.value)}
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {errors.due_date && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.due_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Deskripsi (Opsional)
                                </label>

                                <textarea
                                    value={data.description}
                                    onChange={(e) => setData('description', e.target.value)}
                                    rows={2}
                                    placeholder="Tambahkan keterangan..."
                                    className="w-full resize-none rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />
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
                                        : editingDebt
                                            ? 'Simpan Perubahan'
                                            : 'Tambah Catatan'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Payment Modal */}
            {showPaymentModal && selectedDebt && (
                <div
                    className="fixed inset-0 z-[60] flex items-center justify-center overflow-y-auto bg-slate-950/60 p-4 backdrop-blur-sm"
                    onMouseDown={(e) => {
                        if (e.target === e.currentTarget) closePaymentModal();
                    }}
                >
                    <div className="my-auto w-full max-w-md rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-2xl">
                        <div className="mb-5 flex items-center justify-between">
                            <div>
                                <h2 className="font-bold text-[var(--app-text)]">
                                    Catat Pembayaran
                                </h2>

                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    {selectedDebt.title}
                                </p>
                            </div>

                            <button
                                onClick={closePaymentModal}
                                className="rounded-lg p-2 text-[var(--app-muted)] hover:bg-[var(--app-bg)]"
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <div className="mb-4 rounded-xl bg-[var(--app-bg)] p-4">
                            <p className="text-sm text-[var(--app-muted)]">
                                Sisa pembayaran
                            </p>

                            <strong className="mt-1 block text-lg text-[var(--app-text)]">
                                {formatCurrency(
                                    Number(selectedDebt.remaining_amount ??
                                        (Number(selectedDebt.amount || 0) -
                                            Number(selectedDebt.paid_amount || 0)))
                                )}
                            </strong>
                        </div>

                        <form onSubmit={submitPayment} className="space-y-4">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Dompet Pembayaran
                                </label>

                                <select
                                    value={paymentForm.wallet_id}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            wallet_id: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                >
                                    <option value="">Pilih dompet</option>

                                    {wallets.map((wallet) => (
                                        <option key={wallet.id} value={wallet.id}>
                                            {wallet.name}
                                        </option>
                                    ))}
                                </select>

                                {paymentErrors.wallet_id && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {paymentErrors.wallet_id}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nominal Pembayaran
                                </label>

                                <div className="flex items-center rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 focus-within:border-[var(--app-primary)]">
                                    <span className="text-sm font-semibold text-[var(--app-muted)]">
                                        Rp
                                    </span>

                                    <input
                                        value={formatNumberDots(paymentForm.amount)}
                                        onChange={(e) =>
                                            setPaymentForm({
                                                ...paymentForm,
                                                amount: parseDigits(e.target.value),
                                            })
                                        }
                                        inputMode="numeric"
                                        required
                                        placeholder="100.000"
                                        className="w-full bg-transparent px-3 py-3 text-sm text-[var(--app-text)] outline-none"
                                    />
                                </div>

                                {paymentErrors.amount && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {paymentErrors.amount}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Tanggal Pembayaran
                                </label>

                                <input
                                    type="date"
                                    value={paymentForm.payment_date}
                                    max={today()}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            payment_date: e.target.value,
                                        })
                                    }
                                    required
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {paymentErrors.payment_date && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {paymentErrors.payment_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Keterangan (Opsional)
                                </label>

                                <textarea
                                    value={paymentForm.description}
                                    onChange={(e) =>
                                        setPaymentForm({
                                            ...paymentForm,
                                            description: e.target.value,
                                        })
                                    }
                                    rows={2}
                                    placeholder="Contoh: Pembayaran tahap pertama"
                                    className="w-full resize-none rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {paymentErrors.description && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {paymentErrors.description}
                                    </p>
                                )}
                            </div>

                            <div className="flex gap-3 border-t border-[var(--app-border)] pt-4">
                                <button
                                    type="button"
                                    onClick={closePaymentModal}
                                    className="flex-1 rounded-xl border border-[var(--app-border)] px-4 py-3 text-sm font-semibold text-[var(--app-muted)]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={!wallets.length}
                                    className="flex-1 rounded-xl bg-[var(--app-primary)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--app-primary-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    Simpan Pembayaran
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
    <MainLayout title="Debt Management">{page}</MainLayout>
);