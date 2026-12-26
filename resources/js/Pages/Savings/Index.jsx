
import { useMemo, useState } from 'react';
import { Head, router, useForm } from '@inertiajs/react';
import {
    Plus,
    Search,
    Pencil,
    Trash2,
    X,
    Target,
    Wallet,
    CalendarDays,
    TrendingUp,
    CheckCircle2,
    Clock,
    Plane,
    Car,
    Laptop,
    GraduationCap,
    Home,
    Heart,
    Gift,
    Smartphone,
    Briefcase,
    CircleDollarSign,
    ArrowUpRight,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import {
    formatCurrency,
    formatNumberDots,
    parseDigits,
} from '../../Utils/formatCurrency';

const iconOptions = [
    { name: 'Target', icon: Target },
    { name: 'Plane', icon: Plane },
    { name: 'Car', icon: Car },
    { name: 'Laptop', icon: Laptop },
    { name: 'GraduationCap', icon: GraduationCap },
    { name: 'Home', icon: Home },
    { name: 'Heart', icon: Heart },
    { name: 'Gift', icon: Gift },
    { name: 'Smartphone', icon: Smartphone },
    { name: 'Briefcase', icon: Briefcase },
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
    target_amount: '',
    current_amount: '0',
    target_date: '',
    icon: 'Target',
    color: '#0F9D8A',
    description: '',
};

function GoalIcon({ name, size = 23 }) {
    const selected = iconOptions.find((item) => item.name === name);
    const Icon = selected?.icon || Target;

    return <Icon size={size} />;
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

export default function Index({ goals = [], summary = {} }) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');
    const [showModal, setShowModal] = useState(false);
    const [editingGoal, setEditingGoal] = useState(null);

    const {
        data,
        setData,
        processing,
        errors,
        reset,
        clearErrors,
    } = useForm(initialForm);

    const filteredGoals = useMemo(() => {
        return goals.filter((goal) => {
            const matchesSearch = goal.name
                ?.toLowerCase()
                .includes(search.toLowerCase());

            const percentage =
                Number(goal.percentage) ||
                (Number(goal.target_amount) > 0
                    ? (Number(goal.current_amount || 0) /
                          Number(goal.target_amount)) *
                      100
                    : 0);

            const matchesTab =
                activeTab === 'all' ||
                (activeTab === 'active' && percentage < 100) ||
                (activeTab === 'completed' && percentage >= 100);

            return matchesSearch && matchesTab;
        });
    }, [goals, search, activeTab]);

    const totalTarget =
        Number(summary.total_target) ||
        goals.reduce(
            (sum, goal) => sum + Number(goal.target_amount || 0),
            0
        );

    const totalSaved =
        Number(summary.total_saved) ||
        goals.reduce(
            (sum, goal) => sum + Number(goal.current_amount || 0),
            0
        );

    const completedCount = goals.filter(
        (goal) =>
            Number(goal.current_amount || 0) >=
            Number(goal.target_amount || 0)
    ).length;

    const remaining = Math.max(totalTarget - totalSaved, 0);

    const openCreateModal = () => {
        setEditingGoal(null);
        clearErrors();
        reset();
        setData(initialForm);
        setShowModal(true);
    };

    const openEditModal = (goal) => {
        setEditingGoal(goal);
        clearErrors();

        setData({
            name: goal.name || '',
            target_amount: String(goal.target_amount || ''),
            current_amount: String(goal.current_amount || 0),
            target_date: goal.target_date || '',
            icon: goal.icon || 'Target',
            color: goal.color || '#0F9D8A',
            description: goal.description || '',
        });

        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setEditingGoal(null);
        reset();
        clearErrors();
    };

    const submit = (event) => {
        event.preventDefault();

        const payload = {
            ...data,
            target_amount: parseDigits(data.target_amount),
            current_amount: parseDigits(data.current_amount),
        };

        if (editingGoal) {
            router.put(`/savings/${editingGoal.id}`, payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        } else {
            router.post('/savings', payload, {
                preserveScroll: true,
                onSuccess: closeModal,
            });
        }
    };

    const deleteGoal = (goal) => {
        const confirmed = window.confirm(
            `Yakin ingin menghapus target "${goal.name}"?`
        );

        if (!confirmed) return;

        router.delete(`/savings/${goal.id}`, {
            preserveScroll: true,
        });
    };

    return (
        <>
            <Head title="Saving Goals" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Saving Goals
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Wujudkan rencana keuangan dengan target tabungan.
                        </p>
                    </div>

                    <button
                        onClick={openCreateModal}
                        className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-teal-900/10 transition hover:bg-[var(--app-primary-hover)]"
                    >
                        <Plus size={18} />
                        Buat Target
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Total Target
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-[var(--app-text)]">
                                    {formatCurrency(totalTarget)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-teal-500/10 p-3 text-teal-600">
                                <Target size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Total Terkumpul
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-emerald-600">
                                    {formatCurrency(totalSaved)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                                <Wallet size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Sisa Target
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-amber-600">
                                    {formatCurrency(remaining)}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600">
                                <TrendingUp size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Target Tercapai
                                </p>
                                <h2 className="mt-2 text-xl font-bold text-[var(--app-text)]">
                                    {completedCount} / {goals.length}
                                </h2>
                            </div>
                            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-500">
                                <CheckCircle2 size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Overall Progress */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-6">
                    <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Keseluruhan Tabungan
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Progres seluruh target tabunganmu.
                            </p>
                        </div>

                        <span className="text-xl font-bold text-[var(--app-primary)]">
                            {totalTarget > 0
                                ? Math.min(
                                      (totalSaved / totalTarget) * 100,
                                      100
                                  ).toFixed(1)
                                : '0.0'}
                            %
                        </span>
                    </div>

                    <div className="mt-5">
                        <ProgressBar
                            percentage={
                                totalTarget > 0
                                    ? (totalSaved / totalTarget) * 100
                                    : 0
                            }
                            color="#0F9D8A"
                        />
                    </div>

                    <div className="mt-3 flex justify-between gap-3 text-xs text-[var(--app-muted)]">
                        <span>{formatCurrency(totalSaved)} terkumpul</span>
                        <span>{formatCurrency(totalTarget)} target</span>
                    </div>
                </div>

                {/* Goal List */}
                <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="flex flex-col gap-4 border-b border-[var(--app-border)] p-5">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Daftar Target
                            </h2>
                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Pantau perkembangan setiap target tabungan.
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
                                    placeholder="Cari target..."
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-2.5 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)] lg:w-64"
                                />
                            </div>

                            <div className="flex flex-wrap gap-2">
                                {[
                                    { value: 'all', label: 'Semua' },
                                    { value: 'active', label: 'Berjalan' },
                                    {
                                        value: 'completed',
                                        label: 'Tercapai',
                                    },
                                ].map((tab) => (
                                    <button
                                        key={tab.value}
                                        onClick={() =>
                                            setActiveTab(tab.value)
                                        }
                                        className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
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

                    {filteredGoals.length > 0 ? (
                        <div className="grid grid-cols-1 gap-4 p-5 xl:grid-cols-2">
                            {filteredGoals.map((goal) => {
                                const target = Number(
                                    goal.target_amount || 0
                                );
                                const current = Number(
                                    goal.current_amount || 0
                                );

                                const percentage =
                                    target > 0
                                        ? (current / target) * 100
                                        : 0;

                                const completed = current >= target;
                                const color =
                                    goal.color || '#0F9D8A';

                                return (
                                    <div
                                        key={goal.id}
                                        className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-bg)] p-5 transition duration-200 hover:-translate-y-0.5 hover:border-[var(--app-primary)]/50 hover:shadow-md"
                                    >
                                        <div className="flex items-start justify-between gap-3">
                                            <div className="flex min-w-0 items-center gap-3">
                                                <div
                                                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl"
                                                    style={{
                                                        backgroundColor: `${color}18`,
                                                        color,
                                                    }}
                                                >
                                                    <GoalIcon
                                                        name={goal.icon}
                                                    />
                                                </div>

                                                <div className="min-w-0">
                                                    <h3 className="truncate font-bold text-[var(--app-text)]">
                                                        {goal.name}
                                                    </h3>

                                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                        {goal.description ||
                                                            'Target tabungan pribadi'}
                                                    </p>
                                                </div>
                                            </div>

                                            <div className="flex shrink-0 gap-1">
                                                <button
                                                    onClick={() =>
                                                        openEditModal(goal)
                                                    }
                                                    title="Edit target"
                                                    className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-teal-500/10 hover:text-[var(--app-primary)]"
                                                >
                                                    <Pencil size={16} />
                                                </button>

                                                <button
                                                    onClick={() =>
                                                        deleteGoal(goal)
                                                    }
                                                    title="Hapus target"
                                                    className="rounded-lg p-2 text-[var(--app-muted)] transition hover:bg-rose-500/10 hover:text-rose-500"
                                                >
                                                    <Trash2 size={16} />
                                                </button>
                                            </div>
                                        </div>

                                        <div className="mt-6 flex items-end justify-between gap-3">
                                            <div>
                                                <p className="text-xs text-[var(--app-muted)]">
                                                    Tabungan terkumpul
                                                </p>
                                                <p className="mt-1 text-lg font-bold text-[var(--app-text)]">
                                                    {formatCurrency(current)}
                                                </p>
                                            </div>

                                            <span
                                                className={`text-sm font-bold ${
                                                    completed
                                                        ? 'text-emerald-600'
                                                        : 'text-[var(--app-primary)]'
                                                }`}
                                            >
                                                {Math.min(
                                                    percentage,
                                                    100
                                                ).toFixed(0)}
                                                %
                                            </span>
                                        </div>

                                        <div className="mt-3">
                                            <ProgressBar
                                                percentage={percentage}
                                                color={
                                                    completed
                                                        ? '#0F9D70'
                                                        : color
                                                }
                                            />
                                        </div>

                                        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                                            <span className="text-[var(--app-muted)]">
                                                Target:{' '}
                                                {formatCurrency(target)}
                                            </span>

                                            <span
                                                className={`font-semibold ${
                                                    completed
                                                        ? 'text-emerald-600'
                                                        : 'text-amber-600'
                                                }`}
                                            >
                                                {completed
                                                    ? 'Target tercapai!'
                                                    : `Kurang ${formatCurrency(
                                                          Math.max(
                                                              target - current,
                                                              0
                                                          )
                                                      )}`}
                                            </span>
                                        </div>

                                        {goal.target_date && (
                                            <div className="mt-4 flex items-center gap-2 border-t border-[var(--app-border)] pt-3 text-xs text-[var(--app-muted)]">
                                                <CalendarDays size={15} />
                                                Target tanggal:{' '}
                                                {new Date(
                                                    `${goal.target_date}T00:00:00`
                                                ).toLocaleDateString(
                                                    'id-ID',
                                                    {
                                                        day: 'numeric',
                                                        month: 'long',
                                                        year: 'numeric',
                                                    }
                                                )}
                                            </div>
                                        )}

                                        {completed && (
                                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-500/10 p-3 text-xs font-semibold text-emerald-600">
                                                <CheckCircle2 size={16} />
                                                Selamat! Target tabunganmu
                                                sudah tercapai.
                                            </div>
                                        )}

                                        {!completed && (
                                            <div className="mt-4 flex items-center gap-2 rounded-lg bg-teal-500/10 p-3 text-xs font-medium text-[var(--app-primary)]">
                                                <Clock size={16} />
                                                Terus tingkatkan tabunganmu.
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <Target size={32} />
                            </div>

                            <h3 className="font-semibold text-[var(--app-text)]">
                                Belum ada target tabungan
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                Mulai buat target tabungan agar rencana
                                keuanganmu lebih terarah.
                            </p>

                            <button
                                onClick={openCreateModal}
                                className="mt-5 text-sm font-semibold text-[var(--app-primary)] hover:underline"
                            >
                                + Buat target pertama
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
                                    {editingGoal
                                        ? 'Edit Target Tabungan'
                                        : 'Buat Target Tabungan'}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Masukkan detail rencana tabunganmu.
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
                                    Nama Target
                                </label>

                                <input
                                    type="text"
                                    value={data.name}
                                    onChange={(e) =>
                                        setData('name', e.target.value)
                                    }
                                    placeholder="Contoh: Beli Laptop"
                                    maxLength={100}
                                    required
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {errors.name && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.name}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Nominal Target
                                </label>

                                <div className="flex items-center rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 focus-within:border-[var(--app-primary)]">
                                    <span className="text-sm font-semibold text-[var(--app-muted)]">
                                        Rp
                                    </span>

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={formatNumberDots(
                                            data.target_amount
                                        )}
                                        onChange={(e) =>
                                            setData(
                                                'target_amount',
                                                parseDigits(e.target.value)
                                            )
                                        }
                                        placeholder="5.000.000"
                                        required
                                        className="w-full bg-transparent px-3 py-3 text-sm text-[var(--app-text)] outline-none"
                                    />
                                </div>

                                {errors.target_amount && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.target_amount}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Tabungan Saat Ini
                                </label>

                                <div className="flex items-center rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 focus-within:border-[var(--app-primary)]">
                                    <span className="text-sm font-semibold text-[var(--app-muted)]">
                                        Rp
                                    </span>

                                    <input
                                        type="text"
                                        inputMode="numeric"
                                        value={formatNumberDots(
                                            data.current_amount
                                        )}
                                        onChange={(e) =>
                                            setData(
                                                'current_amount',
                                                parseDigits(e.target.value)
                                            )
                                        }
                                        placeholder="0"
                                        className="w-full bg-transparent px-3 py-3 text-sm text-[var(--app-text)] outline-none"
                                    />
                                </div>

                                {errors.current_amount && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.current_amount}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-2 block text-sm font-medium text-[var(--app-text)]">
                                    Target Tanggal
                                </label>

                                <input
                                    type="date"
                                    value={data.target_date}
                                    onChange={(e) =>
                                        setData('target_date', e.target.value)
                                    }
                                    className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                                />

                                {errors.target_date && (
                                    <p className="mt-1 text-xs text-rose-500">
                                        {errors.target_date}
                                    </p>
                                )}
                            </div>

                            <div>
                                <label className="mb-3 block text-sm font-medium text-[var(--app-text)]">
                                    Pilih Ikon
                                </label>

                                <div className="grid grid-cols-5 gap-2">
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
                                                        ? 'border-[var(--app-primary)] bg-[var(--app-primary)]/10 text-[var(--app-primary)]'
                                                        : 'border-[var(--app-border)] text-[var(--app-muted)] hover:border-[var(--app-primary)]/50'
                                                }`}
                                            >
                                                <Icon size={19} />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div>
                                <label className="mb-3 block text-sm font-medium text-[var(--app-text)]">
                                    Warna Target
                                </label>

                                <div className="flex flex-wrap gap-3">
                                    {colorOptions.map((color) => (
                                        <button
                                            key={color}
                                            type="button"
                                            onClick={() =>
                                                setData('color', color)
                                            }
                                            title={color}
                                            className={`flex h-9 w-9 items-center justify-center rounded-full transition ${
                                                data.color === color
                                                    ? 'ring-2 ring-offset-2 ring-offset-[var(--app-card)]'
                                                    : ''
                                            }`}
                                            style={{
                                                backgroundColor: color,
                                                '--tw-ring-color': color,
                                            }}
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
                                    rows={3}
                                    maxLength={500}
                                    placeholder="Ceritakan tujuan tabunganmu..."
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
                                        : editingGoal
                                          ? 'Simpan Perubahan'
                                          : 'Buat Target'}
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
    <MainLayout title="Saving Goals">{page}</MainLayout>
);
