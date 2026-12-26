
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
    Tag,
    Utensils,
    Car,
    ShoppingBag,
    Receipt,
    Film,
    Briefcase,
    Laptop,
    TrendingUp,
    Heart,
    GraduationCap,
    Home,
    Wallet,
    Gift,
    CircleDollarSign,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';

const iconOptions = [
    { name: 'Tag', icon: Tag },
    { name: 'Utensils', icon: Utensils },
    { name: 'Car', icon: Car },
    { name: 'ShoppingBag', icon: ShoppingBag },
    { name: 'Receipt', icon: Receipt },
    { name: 'Film', icon: Film },
    { name: 'Briefcase', icon: Briefcase },
    { name: 'Laptop', icon: Laptop },
    { name: 'TrendingUp', icon: TrendingUp },
    { name: 'Heart', icon: Heart },
    { name: 'GraduationCap', icon: GraduationCap },
    { name: 'Home', icon: Home },
    { name: 'Wallet', icon: Wallet },
    { name: 'Gift', icon: Gift },
    { name: 'CircleDollarSign', icon: CircleDollarSign },
];

const colorOptions = [
    '#0F9D8A',
    '#3B82F6',
    '#8B5CF6',
    '#EC4899',
    '#F59E0B',
    '#EF4444',
    '#14B8A6',
    '#64748B',
];

const initialForm = {
    name: '',
    type: 'expense',
    icon: 'Tag',
    color: '#0F9D8A',
};

function CategoryIcon({ name, color, size = 20 }) {
    const selected = iconOptions.find((item) => item.name === name);
    const Icon = selected?.icon || Tag;

    return <Icon size={size} color={color || '#0F9D8A'} />;
}

export default function Index({ categories = [] }) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState(null);

    const {
        data,
        setData,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm(initialForm);

    const filteredCategories = useMemo(() => {
        return categories.filter((category) => {
            const matchesTab =
                activeTab === 'all' || category.type === activeTab;

            const matchesSearch = category.name
                ?.toLowerCase()
                .includes(search.toLowerCase());

            return matchesTab && matchesSearch;
        });
    }, [categories, activeTab, search]);

    const incomeCount = categories.filter(
        (category) => category.type === 'income'
    ).length;

    const expenseCount = categories.filter(
        (category) => category.type === 'expense'
    ).length;

    const openCreateModal = () => {
        setEditingCategory(null);
        reset();
        clearErrors();
        setData(initialForm);
        setShowModal(true);
    };

    const openEditModal = (category) => {
        setEditingCategory(category);
        clearErrors();

        setData({
            name: category.name || '',
            type: category.type || 'expense',
            icon: category.icon || 'Tag',
            color: category.color || '#0F9D8A',
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        reset();
        clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();

        if (editingCategory) {
            router.put(`/categories/${editingCategory.id}`, data, {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        } else {
            router.post('/categories', data, {
                preserveScroll: true,
                onSuccess: () => closeModal(),
            });
        }
    };

    const deleteCategory = (category) => {
        const confirmed = window.confirm(
            `Yakin ingin menghapus kategori "${category.name}"?`
        );

        if (!confirmed) return;

        router.delete(`/categories/${category.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Categories" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-[var(--app-text)]">
                            Categories
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Kelola kategori pemasukan dan pengeluaranmu.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[var(--app-primary-hover)]"
                    >
                        <Plus size={18} />
                        Tambah Kategori
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Total Kategori
                                </p>
                                <h2 className="mt-2 text-3xl font-bold text-[var(--app-text)]">
                                    {categories.length}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-600">
                                <Tag size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Pemasukan
                                </p>
                                <h2 className="mt-2 text-3xl font-bold text-emerald-600">
                                    {incomeCount}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                                <ArrowDownLeft size={24} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Pengeluaran
                                </p>
                                <h2 className="mt-2 text-3xl font-bold text-rose-500">
                                    {expenseCount}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-rose-500/10 p-3 text-rose-500">
                                <ArrowUpRight size={24} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Category List */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="flex flex-col gap-4 border-b border-[var(--app-border)] p-5 lg:flex-row lg:items-center lg:justify-between">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Daftar Kategori
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Atur kategori sesuai kebutuhan keuanganmu.
                            </p>
                        </div>

                        <div className="flex flex-col gap-3 sm:flex-row">
                            <div className="relative">
                                <Search
                                    size={17}
                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                />
                                <input
                                    type="text"
                                    value={search}
                                    onChange={(e) => setSearch(e.target.value)}
                                    placeholder="Cari kategori..."
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none transition focus:border-[var(--app-primary)] sm:w-56"
                                />
                            </div>

                            <div className="flex rounded-xl bg-[var(--app-bg)] p-1">
                                {[
                                    { value: 'all', label: 'Semua' },
                                    { value: 'income', label: 'Masuk' },
                                    { value: 'expense', label: 'Keluar' },
                                ].map((tab) => (
                                    <button
                                        key={tab.value}
                                        onClick={() => setActiveTab(tab.value)}
                                        className={`rounded-lg px-3 py-2 text-xs font-semibold transition ${
                                            activeTab === tab.value
                                                ? 'bg-[var(--app-primary)] text-white shadow-sm'
                                                : 'text-[var(--app-muted)] hover:text-[var(--app-text)]'
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {filteredCategories.length > 0 ? (
                        <div className="grid grid-cols-1 gap-3 p-5 sm:grid-cols-2 xl:grid-cols-3">
                            {filteredCategories.map((category) => (
                                <div
                                    key={category.id}
                                    className="group flex items-center justify-between rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] p-4 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--app-primary)]/50 hover:shadow-md"
                                >
                                    <div className="flex min-w-0 items-center gap-3">
                                        <div
                                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                                            style={{
                                                backgroundColor: `${category.color || '#0F9D8A'}18`,
                                            }}
                                        >
                                            <CategoryIcon
                                                name={category.icon}
                                                color={category.color}
                                                size={22}
                                            />
                                        </div>

                                        <div className="min-w-0">
                                            <h3 className="truncate font-semibold text-[var(--app-text)]">
                                                {category.name}
                                            </h3>

                                            <span
                                                className={`mt-1 inline-flex items-center gap-1 text-xs font-medium ${
                                                    category.type === 'income'
                                                        ? 'text-emerald-600'
                                                        : 'text-rose-500'
                                                }`}
                                            >
                                                {category.type === 'income' ? (
                                                    <ArrowDownLeft size={13} />
                                                ) : (
                                                    <ArrowUpRight size={13} />
                                                )}

                                                {category.type === 'income'
                                                    ? 'Pemasukan'
                                                    : 'Pengeluaran'}
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex shrink-0 items-center gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100">
                                        <button
                                            onClick={() =>
                                                openEditModal(category)
                                            }
                                            title="Edit kategori"
                                            className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-teal-500/10 hover:text-[var(--app-primary)]"
                                        >
                                            <Pencil size={16} />
                                        </button>

                                        <button
                                            onClick={() =>
                                                deleteCategory(category)
                                            }
                                            title="Hapus kategori"
                                            className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-rose-500/10 hover:text-rose-500"
                                        >
                                            <Trash2 size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <Tag size={32} />
                            </div>

                            <h3 className="font-semibold text-[var(--app-text)]">
                                Kategori tidak ditemukan
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                Belum ada kategori yang sesuai dengan
                                pencarianmu.
                            </p>

                            {search === '' && (
                                <button
                                    onClick={openCreateModal}
                                    className="mt-5 text-sm font-semibold text-[var(--app-primary)] hover:underline"
                                >
                                    + Tambahkan kategori pertama
                                </button>
                            )}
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
                                    {editingCategory
                                        ? 'Edit Kategori'
                                        : 'Tambah Kategori'}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Lengkapi informasi kategori di bawah.
                                </p>
                            </div>

                            <button
                                onClick={closeModal}
                                className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-[var(--app-bg)] hover:text-[var(--app-text)]"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <form onSubmit={submit} className="space-y-5 p-5">
                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nama Kategori
                                </label>
                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Makanan"
                                    required
                                    maxLength={50}
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none transition focus:border-[var(--app-primary)]"
                                />
                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Jenis Kategori
                                </label>

                                <div className="grid grid-cols-2 gap-3">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('type', 'income')
                                        }
                                        className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                                            data.type === 'income'
                                                ? 'border-emerald-500 bg-emerald-500/10 text-emerald-600'
                                                : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                        }`}
                                    >
                                        <ArrowDownLeft size={17} />
                                        Pemasukan
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() =>
                                            setData('type', 'expense')
                                        }
                                        className={`flex items-center justify-center gap-2 rounded-xl border p-3 text-sm font-semibold transition ${
                                            data.type === 'expense'
                                                ? 'border-rose-500 bg-rose-500/10 text-rose-500'
                                                : 'border-[var(--app-border)] text-[var(--app-muted)]'
                                        }`}
                                    >
                                        <ArrowUpRight size={17} />
                                        Pengeluaran
                                    </button>
                                </div>

                                {errors.type && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.type}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-3 block text-sm font-medium text-[var(--app-text)]">
                                    Pilih Ikon
                                </label>

                                <div className="grid grid-cols-5 gap-2 sm:grid-cols-8">
                                    {iconOptions.map((item) => {
                                        const Icon = item.icon;
                                        const selected =
                                            data.icon === item.name;

                                        return (
                                            <button
                                                key={item.name}
                                                type="button"
                                                title={item.name}
                                                onClick={() =>
                                                    setData('icon', item.name)
                                                }
                                                className={`flex h-11 items-center justify-center rounded-xl border transition ${
                                                    selected
                                                        ? 'border-[var(--app-primary)] bg-[var(--app-primary)]/10'
                                                        : 'border-[var(--app-border)] hover:border-[var(--app-primary)]/50'
                                                }`}
                                            >
                                                <Icon
                                                    size={19}
                                                    color={
                                                        selected
                                                            ? 'var(--app-primary)'
                                                            : 'var(--app-muted)'
                                                    }
                                                />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="mb-3 block text-sm font-medium text-[var(--app-text)]">
                                    Pilih Warna
                                </label>

                                <div className="flex flex-wrap gap-3">
                                    {colorOptions.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() =>
                                                setData('color', color)
                                            }
                                            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                                                data.color === color
                                                    ? 'ring-2 ring-offset-2 ring-offset-[var(--app-card)]'
                                                    : ''
                                            }`}
                                            style={{
                                                backgroundColor: color,
                                                '--tw-ring-color': color,
                                            }}
                                            title={color}
                                        >
                                            {data.color === color && (
                                                <span className="text-sm font-bold text-white">
                                                    ✓
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="flex flex-col-reverse gap-3 border-t border-[var(--app-border)] pt-5 sm:flex-row sm:justify-end">
                                <button
                                    type="button"
                                    onClick={closeModal}
                                    className="rounded-xl border border-[var(--app-border)] px-5 py-3 text-sm font-semibold text-[var(--app-muted)] transition hover:bg-[var(--app-bg)]"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={processing}
                                    className="rounded-xl bg-[var(--app-primary)] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                    {processing
                                        ? 'Menyimpan...'
                                        : editingCategory
                                          ? 'Simpan Perubahan'
                                          : 'Tambah Kategori'}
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
    <MainLayout title="Categories">{page}</MainLayout>
);
