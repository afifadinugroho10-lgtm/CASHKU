import { useState } from 'react';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Wallet,
    Plus,
    CreditCard,
    Banknote,
    Smartphone,
    ArrowUpRight,
    ArrowDownRight,
    Pencil,
    Trash2,
    X,
    Eye,
    EyeOff,
    AlertCircle,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency, formatNumberDots, parseDigits } from '../../Utils/formatCurrency';

const walletTypes = [
    { value: 'cash', label: 'Tunai', icon: Banknote },
    { value: 'bank', label: 'Bank', icon: CreditCard },
    { value: 'e-wallet', label: 'E-Wallet', icon: Smartphone },
];

const walletColors = [
    '#0F9D8A',
    '#0D9488',
    '#10B981',
    '#06B6D4',
    '#F59E0B',
    '#F43F5E',
    '#EC4899',
    '#3B82F6',
];

const initialForm = {
    name: '',
    type: 'cash',
    initial_balance: '',
    color: '#0F9D8A',
    description: '',
    is_active: true,
};

const inputClass =
    'w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none transition focus:border-[#0F9D8A] focus:ring-2 focus:ring-teal-500/10';

function ErrorText({ children }) {
    return <p className="mt-1 text-xs text-rose-500">{children}</p>;
}

export default function Index({ wallets = [] }) {
    const { errors: pageErrors = {}, flash = {} } = usePage().props;

    const [modalOpen, setModalOpen] = useState(false);
    const [editingWallet, setEditingWallet] = useState(null);
    const [showInactive, setShowInactive] = useState(false);
    const [deletingId, setDeletingId] = useState(null);

    const { data, setData, processing, errors, reset, clearErrors } =
        useForm(initialForm);

    const activeWallets = wallets.filter((wallet) => wallet.is_active);
    const inactiveWallets = wallets.filter((wallet) => !wallet.is_active);

    const totalBalance = wallets.reduce(
        (total, wallet) => total + Number(wallet.balance || 0), 0
    );

    const totalIncome = wallets.reduce(
        (total, wallet) => total + Number(wallet.income || 0), 0
    );

    const totalExpense = wallets.reduce(
        (total, wallet) => total + Number(wallet.expense || 0), 0
    );

    const openCreateModal = () => {
        setEditingWallet(null);
        clearErrors();
        reset();
        setData({ ...initialForm });
        setModalOpen(true);
    };

    const openEditModal = (wallet) => {
        setEditingWallet(wallet);
        clearErrors();

        setData({
            name: wallet.name,
            type: wallet.type,
            initial_balance: String(wallet.initial_balance ?? 0),
            color: wallet.color || '#0F9D8A',
            description: wallet.description || '',
            is_active: Boolean(wallet.is_active),
        });

        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingWallet(null);
        clearErrors();
        reset();
    };

    const submit = (e) => {
        e.preventDefault();

        const payload = {
            ...data,
            initial_balance: Number(parseDigits(data.initial_balance) || 0),
            color: data.color || '#0F9D8A',
        };

        if (editingWallet) {
            router.put(`/wallets/${editingWallet.id}`, payload, {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            router.post('/wallets', payload, {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteWallet = (wallet) => {
        if (confirm(`Yakin ingin menghapus dompet "${wallet.name}"?`)) {
            setDeletingId(wallet.id);
            router.delete(`/wallets/${wallet.id}`, {
                preserveScroll: true,
                onFinish: () => setDeletingId(null),
            });
        }
    };

    const toggleActive = (wallet) => {
        router.put(`/wallets/${wallet.id}`, {
            name: wallet.name,
            type: wallet.type,
            initial_balance: Number(wallet.initial_balance || 0),
            color: wallet.color || '#0F9D8A',
            description: wallet.description || '',
            is_active: !wallet.is_active,
        }, {
            preserveScroll: true,
        });
    };

    const displayedWallets = showInactive ? inactiveWallets : activeWallets;
    const currentColor = data.color || '#0F9D8A';
    const walletError = pageErrors.wallet || errors.wallet;

    return (
        <>
            <Head title="My Wallets" />

            <div className="mx-auto max-w-[1500px] space-y-8 text-[var(--app-text)]">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="rounded-xl bg-teal-500/10 p-2.5 text-[#0F9D8A]">
                                <Wallet size={22} />
                            </div>

                            <h1 className="text-2xl font-bold md:text-3xl">
                                My Wallets
                            </h1>
                        </div>

                        <p className="mt-3 text-sm text-[var(--app-muted)]">
                            Kelola seluruh tempat penyimpanan uangmu.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#087F70]"
                    >
                        <Plus size={18} />
                        Tambah Dompet
                    </button>
                </div>

                {/* ALERT ERROR / SUCCESS */}
                {walletError && (
                    <div className="flex items-center gap-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-sm text-rose-500">
                        <AlertCircle size={18} className="shrink-0" />
                        <span>{walletError}</span>
                    </div>
                )}

                {flash?.success && (
                    <div className="rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-600">
                        {flash.success}
                    </div>
                )}

                {/* SUMMARY */}
                <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                    <SummaryCard
                        title="Total Saldo"
                        value={formatCurrency(totalBalance)}
                        icon={Wallet}
                        color="teal"
                    />

                    <SummaryCard
                        title="Total Pemasukan"
                        value={formatCurrency(totalIncome)}
                        icon={ArrowUpRight}
                        color="green"
                    />

                    <SummaryCard
                        title="Total Pengeluaran"
                        value={formatCurrency(totalExpense)}
                        icon={ArrowDownRight}
                        color="red"
                    />
                </div>

                {/* WALLET LIST */}
                <section className="space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-bold">Daftar Dompet</h2>
                            <p className="mt-1 text-sm text-[var(--app-muted)]">
                                {activeWallets.length} dompet aktif
                            </p>
                        </div>

                        <div className="flex items-center gap-1 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] p-1">
                            <button
                                type="button"
                                onClick={() => setShowInactive(false)}
                                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                    !showInactive
                                        ? 'bg-[#0F9D8A] text-white'
                                        : 'text-[var(--app-muted)] hover:text-[var(--app-text)]'
                                }`}
                            >
                                Aktif ({activeWallets.length})
                            </button>

                            <button
                                type="button"
                                onClick={() => setShowInactive(true)}
                                className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                                    showInactive
                                        ? 'bg-[#0F9D8A] text-white'
                                        : 'text-[var(--app-muted)] hover:text-[var(--app-text)]'
                                }`}
                            >
                                Nonaktif ({inactiveWallets.length})
                            </button>
                        </div>
                    </div>

                    {displayedWallets.length > 0 ? (
                        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
                            {displayedWallets.map((wallet, index) => (
                                <WalletCard
                                    key={wallet.id}
                                    wallet={wallet}
                                    index={index}
                                    isDeleting={deletingId === wallet.id}
                                    onEdit={() => openEditModal(wallet)}
                                    onDelete={() => deleteWallet(wallet)}
                                    onToggle={() => toggleActive(wallet)}
                                />
                            ))}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-dashed border-[var(--app-border)] bg-[var(--app-card)] px-6 py-16 text-center">
                            <Wallet
                                className="mx-auto mb-4 text-[var(--app-muted)]"
                                size={40}
                            />

                            <h3 className="font-semibold">
                                {showInactive
                                    ? 'Tidak ada dompet nonaktif'
                                    : 'Belum ada dompet'}
                            </h3>

                            <p className="mt-2 text-sm text-[var(--app-muted)]">
                                {showInactive
                                    ? 'Dompet yang dinonaktifkan akan muncul di sini.'
                                    : 'Tambahkan dompet untuk mulai mengelola saldo.'}
                            </p>

                            {!showInactive && (
                                <button
                                    type="button"
                                    onClick={openCreateModal}
                                    className="mt-5 rounded-xl bg-[#0F9D8A] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#087F70]"
                                >
                                    Tambah Dompet
                                </button>
                            )}
                        </div>
                    )}
                </section>
            </div>

            {/* CREATE / EDIT MODAL */}
            <AnimatePresence>
                {modalOpen && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4 backdrop-blur-sm"
                        onClick={closeModal}
                    >
                        <motion.div
                            initial={{ opacity: 0, y: 20, scale: 0.97 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 20, scale: 0.97 }}
                            onClick={(e) => e.stopPropagation()}
                            className="my-auto w-full max-w-lg rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-6 text-[var(--app-text)] shadow-2xl"
                        >
                            <div className="mb-6 flex items-center justify-between">
                                <div>
                                    <h2 className="text-xl font-bold">
                                        {editingWallet ? 'Edit Dompet' : 'Tambah Dompet'}
                                    </h2>

                                    <p className="mt-1 text-sm text-[var(--app-muted)]">
                                        Lengkapi informasi dompetmu.
                                    </p>
                                </div>

                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-[var(--app-bg)] hover:text-[var(--app-text)]"
                                >
                                    <X size={20} />
                                </button>
                            </div>

                            <form onSubmit={submit} className="space-y-5">
                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Nama Dompet
                                    </label>

                                    <input
                                        value={data.name}
                                        onChange={(e) => setData('name', e.target.value)}
                                        placeholder="Contoh: Dompet Utama"
                                        className={inputClass}
                                    />

                                    {errors.name && <ErrorText>{errors.name}</ErrorText>}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Jenis Dompet
                                    </label>

                                    <div className="grid grid-cols-3 gap-2">
                                        {walletTypes.map((type) => {
                                            const Icon = type.icon;

                                            return (
                                                <button
                                                    type="button"
                                                    key={type.value}
                                                    onClick={() => setData('type', type.value)}
                                                    className={`flex flex-col items-center gap-2 rounded-xl border p-3 text-xs font-medium transition ${
                                                        data.type === type.value
                                                            ? 'border-[#0F9D8A] bg-teal-500/10 text-[#0F9D8A]'
                                                            : 'border-[var(--app-border)] bg-[var(--app-bg)] text-[var(--app-muted)] hover:border-[#0F9D8A]'
                                                    }`}
                                                >
                                                    <Icon size={20} />
                                                    {type.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {errors.type && <ErrorText>{errors.type}</ErrorText>}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Saldo Awal (Rupiah)
                                    </label>

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={formatNumberDots(data.initial_balance)}
                                        onChange={(e) => setData('initial_balance', parseDigits(e.target.value))}
                                        placeholder="Contoh: 1.000.000"
                                        className={inputClass}
                                    />

                                    {errors.initial_balance && (
                                        <ErrorText>{errors.initial_balance}</ErrorText>
                                    )}

                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                        Nominal otomatis diformat dengan pemisah ribuan.
                                    </p>
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Warna Dompet
                                    </label>

                                    <div className="flex flex-wrap items-center gap-2.5">
                                        {walletColors.map((hex) => {
                                            const selected =
                                                currentColor.toUpperCase() === hex.toUpperCase();

                                            return (
                                                <button
                                                    key={hex}
                                                    type="button"
                                                    onClick={() => setData('color', hex)}
                                                    className={`h-9 w-9 rounded-xl border transition ${
                                                        selected
                                                            ? 'scale-110 border-white ring-2 ring-[#0F9D8A]'
                                                            : 'border-black/10 opacity-85 hover:opacity-100'
                                                    }`}
                                                    style={{ backgroundColor: hex }}
                                                    title={hex}
                                                />
                                            );
                                        })}

                                        <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-3 py-1.5 text-xs">
                                            <input
                                                type="color"
                                                value={currentColor}
                                                onChange={(e) => setData('color', e.target.value)}
                                                className="h-6 w-6 cursor-pointer rounded border-0 bg-transparent p-0"
                                            />

                                            <span className="font-mono uppercase">
                                                {currentColor}
                                            </span>
                                        </label>
                                    </div>

                                    {errors.color && <ErrorText>{errors.color}</ErrorText>}
                                </div>

                                <div>
                                    <label className="mb-2 block text-sm font-medium">
                                        Deskripsi (Opsional)
                                    </label>

                                    <textarea
                                        rows="3"
                                        value={data.description}
                                        onChange={(e) => setData('description', e.target.value)}
                                        placeholder="Keterangan dompet..."
                                        className={`${inputClass} resize-none`}
                                    />

                                    {errors.description && (
                                        <ErrorText>{errors.description}</ErrorText>
                                    )}
                                </div>

                                {editingWallet && (
                                    <label className="flex cursor-pointer items-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-3">
                                        <input
                                            type="checkbox"
                                            checked={data.is_active}
                                            onChange={(e) => setData('is_active', e.target.checked)}
                                            className="h-4 w-4 accent-[#0F9D8A]"
                                        />

                                        <span className="text-sm">
                                            Aktifkan dompet ini
                                        </span>
                                    </label>
                                )}

                                <div className="flex gap-3 pt-2">
                                    <button
                                        type="button"
                                        onClick={closeModal}
                                        className="flex-1 rounded-xl border border-[var(--app-border)] px-4 py-3 text-sm font-semibold text-[var(--app-muted)] transition hover:bg-[var(--app-bg)]"
                                    >
                                        Batal
                                    </button>

                                    <button
                                        type="submit"
                                        disabled={processing}
                                        className="flex-1 rounded-xl bg-[#0F9D8A] px-4 py-3 text-sm font-semibold text-white transition hover:bg-[#087F70] disabled:opacity-50"
                                    >
                                        {processing ? 'Menyimpan...' : 'Simpan Dompet'}
                                    </button>
                                </div>
                            </form>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
}

function SummaryCard({ title, value, icon: Icon, color }) {
    const colors = {
        teal: 'bg-teal-500/10 text-teal-600',
        green: 'bg-emerald-500/10 text-emerald-600',
        red: 'bg-rose-500/10 text-rose-600',
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-sm transition duration-300 hover:-translate-y-1"
        >
            <div className="flex items-center justify-between">
                <p className="text-sm text-[var(--app-muted)]">{title}</p>

                <div className={`rounded-xl p-3 ${colors[color]}`}>
                    <Icon size={20} />
                </div>
            </div>

            <h3 className="mt-5 text-xl font-bold md:text-2xl">
                {value}
            </h3>
        </motion.div>
    );
}

function WalletCard({ wallet, index, isDeleting, onEdit, onDelete, onToggle }) {
    const Icon =
        wallet.type === 'bank'
            ? CreditCard
            : wallet.type === 'e-wallet'
                ? Smartphone
                : Banknote;

    const color = wallet.color || '#0F9D8A';

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.06 }}
            className="relative overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-md"
        >
            <div
                className="absolute -right-10 -top-10 h-36 w-36 rounded-full opacity-10 blur-2xl"
                style={{ backgroundColor: color }}
            />

            <div className="relative">
                <div className="flex items-start justify-between">
                    <div
                        className="rounded-xl p-3"
                        style={{ backgroundColor: `${color}22`, color }}
                    >
                        <Icon size={23} />
                    </div>

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={onEdit}
                            title="Edit dompet"
                            className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:bg-[var(--app-bg)] hover:text-[var(--app-text)]"
                        >
                            <Pencil size={15} />
                        </button>

                        <button
                            type="button"
                            disabled={isDeleting}
                            onClick={onDelete}
                            title="Hapus dompet"
                            className="rounded-lg border border-[var(--app-border)] p-2 text-rose-500 transition hover:bg-rose-500/10 disabled:opacity-50"
                        >
                            <Trash2 size={15} />
                        </button>
                    </div>
                </div>

                <div className="mt-5">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold">{wallet.name}</h3>

                        <span
                            className={`rounded-full px-2 py-1 text-[10px] font-medium ${
                                wallet.is_active
                                    ? 'bg-teal-500/10 text-teal-600'
                                    : 'bg-slate-500/10 text-[var(--app-muted)]'
                            }`}
                        >
                            {wallet.is_active ? 'Aktif' : 'Nonaktif'}
                        </span>
                    </div>

                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                        {walletTypes.find((type) => type.value === wallet.type)?.label || wallet.type}
                        {' · '}
                        {wallet.transaction_count} transaksi
                    </p>

                    <p className="mt-5 text-xs text-[var(--app-muted)]">
                        Saldo saat ini
                    </p>

                    <h2 className="mt-1 text-2xl font-bold">
                        {formatCurrency(wallet.balance)}
                    </h2>
                </div>

                <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[var(--app-border)] pt-4">
                    <div>
                        <p className="text-xs text-[var(--app-muted)]">Pemasukan</p>
                        <p className="mt-1 text-sm font-semibold text-emerald-600">
                            +{formatCurrency(wallet.income)}
                        </p>
                    </div>

                    <div>
                        <p className="text-xs text-[var(--app-muted)]">Pengeluaran</p>
                        <p className="mt-1 text-sm font-semibold text-rose-600">
                            -{formatCurrency(wallet.expense)}
                        </p>
                    </div>
                </div>

                <button
                    type="button"
                    onClick={onToggle}
                    className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl border border-[var(--app-border)] py-2.5 text-xs font-medium text-[var(--app-muted)] transition hover:bg-[var(--app-bg)] hover:text-[var(--app-text)]"
                >
                    {wallet.is_active ? <EyeOff size={15} /> : <Eye size={15} />}
                    {wallet.is_active ? 'Nonaktifkan Dompet' : 'Aktifkan Dompet'}
                </button>
            </div>
        </motion.div>
    );
}

Index.layout = (page) => <MainLayout title="My Wallets">{page}</MainLayout>;