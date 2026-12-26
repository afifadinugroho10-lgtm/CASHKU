import { useEffect, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Search,
    Trash2,
    ArrowDownLeft,
    ArrowUpRight,
    X,
    ReceiptText,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency, formatNumberDots, parseDigits } from '../../Utils/formatCurrency';

export default function Index({
    transactions,
    wallets = [],
    categories = [],
    filters = {},
}) {
    const [showForm, setShowForm] = useState(false);

    const { data, setData, post, processing, errors, reset } = useForm({
        wallet_id: wallets[0]?.id ?? '',
        category_id: '',
        type: 'expense',
        amount: '',
        title: '',
        description: '',
        transaction_date: new Date().toLocaleDateString('en-CA'),
    });

    useEffect(() => {
        if (!data.wallet_id && wallets.length > 0) {
            setData('wallet_id', wallets[0].id);
        }
    }, [wallets, data.wallet_id, setData]);

    const filteredCategories = categories.filter(
        (category) => category.type === data.type
    );

    const submit = (e) => {
        e.preventDefault();

        post('/transactions', {
            onSuccess: () => {
                reset('amount', 'title', 'description', 'category_id');
                setShowForm(false);
            },
        });
    };

    const deleteTransaction = (id) => {
        if (confirm('Yakin ingin menghapus transaksi ini?')) {
            router.delete(`/transactions/${id}`);
        }
    };

    const applyFilter = (type) => {
        router.get('/transactions', {
            search: filters.search || '',
            type,
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const searchTransactions = (value) => {
        router.get('/transactions', {
            search: value,
            type: filters.type || '',
        }, {
            preserveState: true,
            preserveScroll: true,
        });
    };

    const inputClass = "w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-3 text-sm text-[var(--app-text)] outline-none transition focus:border-[#0F9D8A] focus:ring-2 focus:ring-teal-500/10";
    const labelClass = "mb-2 block text-sm font-medium text-[var(--app-text)]";

    return (
        <MainLayout title="Transaksi">
            <Head title="Transaksi" />

            <div className="mx-auto max-w-[1500px] space-y-6">

                {/* HEADER */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <div className="flex items-center gap-2">
                            <div className="rounded-xl bg-teal-500/10 p-2 text-[#0F9D8A]">
                                <ReceiptText size={22} />
                            </div>
                            <h1 className="text-3xl font-bold text-[var(--app-text)]">
                                Transaksi
                            </h1>
                        </div>

                        <p className="mt-3 text-sm text-[var(--app-muted)]">
                            Kelola seluruh pemasukan dan pengeluaranmu.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => setShowForm(!showForm)}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[#087F70]"
                    >
                        {showForm ? <X size={18} /> : <Plus size={18} />}
                        {showForm ? 'Tutup Form' : 'Tambah Transaksi'}
                    </button>
                </div>

                {/* FORM */}
                {showForm && (
                    <form
                        onSubmit={submit}
                        className="space-y-5 rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 shadow-sm md:p-7"
                    >
                        <div>
                            <h2 className="text-lg font-bold text-[var(--app-text)]">
                                Transaksi Baru
                            </h2>
                            <p className="mt-1 text-sm text-[var(--app-muted)]">
                                Masukkan informasi transaksi keuanganmu.
                            </p>
                        </div>

                        <div className="grid gap-5 md:grid-cols-2">
                            <div>
                                <label className={labelClass}>Jenis Transaksi</label>
                                <select
                                    value={data.type}
                                    onChange={(e) => {
                                        setData({
                                            ...data,
                                            type: e.target.value,
                                            category_id: '',
                                        });
                                    }}
                                    className={inputClass}
                                >
                                    <option value="income">Pemasukan</option>
                                    <option value="expense">Pengeluaran</option>
                                </select>
                            </div>

                            <div>
                                <label className={labelClass}>Nominal (Rupiah)</label>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    value={formatNumberDots(data.amount)}
                                    onChange={(e) => setData('amount', parseDigits(e.target.value))}
                                    placeholder="Contoh: 150.000"
                                    className={inputClass}
                                />
                                {errors.amount && (
                                    <p className="mt-1 text-sm text-rose-500">{errors.amount}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Nama Transaksi</label>
                                <input
                                    value={data.title}
                                    onChange={(e) => setData('title', e.target.value)}
                                    placeholder="Contoh: Makan siang"
                                    className={inputClass}
                                />
                                {errors.title && (
                                    <p className="mt-1 text-sm text-rose-500">{errors.title}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Dompet</label>
                                <select
                                    value={data.wallet_id}
                                    onChange={(e) => setData('wallet_id', e.target.value)}
                                    className={inputClass}
                                    required
                                >
                                    <option value="">
                                        {wallets.length ? 'Pilih dompet' : 'Belum ada dompet aktif'}
                                    </option>
                                    {wallets.map((wallet) => (
                                        <option key={wallet.id} value={wallet.id}>
                                            {wallet.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.wallet_id && (
                                    <p className="mt-1 text-sm text-rose-500">{errors.wallet_id}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Kategori</label>
                                <select
                                    value={data.category_id}
                                    onChange={(e) => setData('category_id', e.target.value)}
                                    className={inputClass}
                                >
                                    <option value="">Tanpa kategori</option>
                                    {filteredCategories.map((category) => (
                                        <option key={category.id} value={category.id}>
                                            {category.name}
                                        </option>
                                    ))}
                                </select>
                                {errors.category_id && (
                                    <p className="mt-1 text-sm text-rose-500">{errors.category_id}</p>
                                )}
                            </div>

                            <div>
                                <label className={labelClass}>Tanggal</label>
                                <input
                                    type="date"
                                    max={new Date().toLocaleDateString('en-CA')}
                                    value={data.transaction_date}
                                    onChange={(e) => setData('transaction_date', e.target.value)}
                                    className={inputClass}
                                />
                                {errors.transaction_date && (
                                    <p className="mt-1 text-sm text-rose-500">{errors.transaction_date}</p>
                                )}
                            </div>
                        </div>

                        <div>
                            <label className={labelClass}>Catatan (Opsional)</label>
                            <textarea
                                value={data.description}
                                onChange={(e) => setData('description', e.target.value)}
                                className={inputClass}
                                rows="3"
                                placeholder="Tambahkan catatan transaksi..."
                            />
                        </div>

                        <div className="flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={() => setShowForm(false)}
                                className="rounded-xl border border-[var(--app-border)] px-5 py-3 text-sm font-medium text-[var(--app-muted)] transition hover:bg-[var(--app-bg)]"
                            >
                                Batal
                            </button>

                            <button
                                type="submit"
                                disabled={processing || wallets.length === 0}
                                className="rounded-xl bg-[#0F9D8A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#087F70] disabled:opacity-50"
                            >
                                {processing ? 'Menyimpan...' : 'Simpan Transaksi'}
                            </button>
                        </div>

                        {wallets.length === 0 && (
                            <p className="text-sm text-rose-500">
                                Kamu perlu membuat dompet terlebih dahulu.
                            </p>
                        )}
                    </form>
                )}

                {/* TRANSACTION TABLE */}
                <div className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] shadow-sm">

                    {/* SEARCH AND FILTER */}
                    <div className="space-y-5 p-5 md:p-6">
                        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                            <div className="flex w-full items-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 lg:max-w-md">
                                <Search size={18} className="shrink-0 text-[var(--app-muted)]" />

                                <input
                                    defaultValue={filters.search || ''}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') {
                                            searchTransactions(e.currentTarget.value);
                                        }
                                    }}
                                    placeholder="Cari transaksi, tekan Enter..."
                                    className="w-full bg-transparent text-sm text-[var(--app-text)] outline-none placeholder:text-[var(--app-muted)]"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { label: 'Semua', value: '' },
                                    { label: 'Pemasukan', value: 'income' },
                                    { label: 'Pengeluaran', value: 'expense' },
                                ].map((filter) => (
                                    <button
                                        key={filter.value}
                                        type="button"
                                        onClick={() => applyFilter(filter.value)}
                                        className={`rounded-xl px-4 py-2.5 text-sm font-medium transition ${
                                            (filters.type || '') === filter.value
                                                ? 'bg-[#0F9D8A] text-white'
                                                : 'border border-[var(--app-border)] text-[var(--app-muted)] hover:border-[#0F9D8A] hover:text-[#0F9D8A]'
                                        }`}
                                    >
                                        {filter.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="text-sm text-[var(--app-muted)]">
                            Menampilkan {transactions.data.length} dari {transactions.total} transaksi
                        </div>
                    </div>

                    {/* TABLE */}
                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[750px] text-left">
                            <thead>
                                <tr className="border-y border-[var(--app-border)] bg-[var(--app-bg)] text-xs text-[var(--app-muted)]">
                                    <th className="px-5 py-4 font-semibold">TRANSAKSI</th>
                                    <th className="px-5 py-4 font-semibold">KATEGORI</th>
                                    <th className="px-5 py-4 font-semibold">DOMPET</th>
                                    <th className="px-5 py-4 font-semibold">TANGGAL</th>
                                    <th className="px-5 py-4 text-right font-semibold">NOMINAL</th>
                                    <th className="px-5 py-4 text-right font-semibold">AKSI</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-[var(--app-border)]">
                                {transactions.data.map((item) => (
                                    <tr
                                        key={item.id}
                                        className="transition hover:bg-[var(--app-bg)]"
                                    >
                                        <td className="px-5 py-4">
                                            <div className="flex items-center gap-3">
                                                <div className={`rounded-xl p-2 ${
                                                    item.type === 'income'
                                                        ? 'bg-emerald-500/10 text-emerald-600'
                                                        : 'bg-rose-500/10 text-rose-600'
                                                }`}>
                                                    {item.type === 'income'
                                                        ? <ArrowDownLeft size={18} />
                                                        : <ArrowUpRight size={18} />
                                                    }
                                                </div>

                                                <span className="text-sm font-semibold text-[var(--app-text)]">
                                                    {item.title}
                                                </span>
                                            </div>
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--app-muted)]">
                                            {item.category?.name || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--app-muted)]">
                                            {item.wallet?.name || '-'}
                                        </td>

                                        <td className="px-5 py-4 text-sm text-[var(--app-muted)]">
                                            {item.transaction_date}
                                        </td>

                                        <td className={`px-5 py-4 text-right text-sm font-semibold ${
                                            item.type === 'income'
                                                ? 'text-emerald-600'
                                                : 'text-rose-600'
                                        }`}>
                                            {item.type === 'income' ? '+' : '-'}
                                            {formatCurrency(item.amount)}
                                        </td>

                                        <td className="px-5 py-4 text-right">
                                            <button
                                                type="button"
                                                onClick={() => deleteTransaction(item.id)}
                                                className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-rose-500/10 hover:text-rose-500"
                                                title="Hapus transaksi"
                                            >
                                                <Trash2 size={17} />
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {transactions.data.length === 0 && (
                                    <tr>
                                        <td colSpan="6" className="py-16 text-center">
                                            <ReceiptText
                                                size={38}
                                                className="mx-auto mb-3 text-[var(--app-muted)] opacity-50"
                                            />
                                            <p className="font-medium text-[var(--app-text)]">
                                                Belum ada transaksi
                                            </p>
                                            <p className="mt-1 text-sm text-[var(--app-muted)]">
                                                Coba ubah pencarian atau tambahkan transaksi baru.
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    {/* PAGINATION */}
                    <div className="flex flex-col justify-between gap-4 border-t border-[var(--app-border)] p-5 sm:flex-row sm:items-center">
                        <span className="text-sm text-[var(--app-muted)]">
                            Halaman {transactions.current_page} dari {transactions.last_page}
                        </span>

                        <div className="flex flex-wrap gap-2">
                            {transactions.links.map((link, index) => (
                                <button
                                    key={index}
                                    type="button"
                                    disabled={!link.url}
                                    onClick={() => router.visit(link.url)}
                                    className={`rounded-lg px-3 py-2 text-sm transition ${
                                        link.active
                                            ? 'bg-[#0F9D8A] text-white'
                                            : 'border border-[var(--app-border)] bg-[var(--app-bg)] text-[var(--app-text)] hover:border-[#0F9D8A]'
                                    } disabled:opacity-30`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </MainLayout>
    );
}