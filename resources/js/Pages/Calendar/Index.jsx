
import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    ChevronLeft,
    ChevronRight,
    CalendarDays,
    TrendingUp,
    TrendingDown,
    Wallet,
    ArrowDownLeft,
    ArrowUpRight,
    Clock,
    CalendarCheck,
    CircleDollarSign,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';
import { formatCurrency } from '../../Utils/formatCurrency';

const MONTHS = [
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
];

const DAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function dateKey(year, month, day) {
    return `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

function SummaryCard({ title, value, icon: Icon, color, bg }) {
    return (
        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
            <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                    <p className="text-sm text-[var(--app-muted)]">{title}</p>
                    <h2 className={`mt-2 text-xl font-bold ${color}`}>
                        {formatCurrency(value)}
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
    transactions = [],
    summary = {},
    filters = {},
}) {
    const today = new Date();

    const [currentMonth, setCurrentMonth] = useState(
        Number(filters.month || today.getMonth() + 1) - 1
    );

    const [currentYear, setCurrentYear] = useState(
        Number(filters.year || today.getFullYear())
    );

    const [selectedDate, setSelectedDate] = useState(
        filters.selected_date || dateKey(
            today.getFullYear(),
            today.getMonth(),
            today.getDate()
        )
    );

    const [viewMode, setViewMode] = useState('month');

    const firstDay = new Date(currentYear, currentMonth, 1).getDay();
    const daysInMonth = new Date(
        currentYear,
        currentMonth + 1,
        0
    ).getDate();

    const calendarCells = useMemo(() => {
        const cells = [];

        for (let i = 0; i < firstDay; i++) {
            cells.push(null);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            cells.push(day);
        }

        return cells;
    }, [firstDay, daysInMonth]);

    const transactionMap = useMemo(() => {
        const map = {};

        transactions.forEach((transaction) => {
            const key = String(
                transaction.transaction_date || ''
            ).slice(0, 10);

            if (!key) return;

            if (!map[key]) {
                map[key] = {
                    income: 0,
                    expense: 0,
                    transactions: [],
                };
            }

            const amount = Number(transaction.amount || 0);

            if (transaction.type === 'income') {
                map[key].income += amount;
            } else {
                map[key].expense += amount;
            }

            map[key].transactions.push(transaction);
        });

        return map;
    }, [transactions]);

    const selectedTransactions =
        transactionMap[selectedDate]?.transactions || [];

    const selectedIncome = selectedTransactions
        .filter((item) => item.type === 'income')
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const selectedExpense = selectedTransactions
        .filter((item) => item.type === 'expense')
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

    const goToMonth = (direction) => {
        let nextMonth = currentMonth + direction;
        let nextYear = currentYear;

        if (nextMonth < 0) {
            nextMonth = 11;
            nextYear--;
        }

        if (nextMonth > 11) {
            nextMonth = 0;
            nextYear++;
        }

        setCurrentMonth(nextMonth);
        setCurrentYear(nextYear);

        router.get(
            '/calendar',
            {
                month: nextMonth + 1,
                year: nextYear,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const goToToday = () => {
        const year = today.getFullYear();
        const month = today.getMonth();
        const day = today.getDate();

        setCurrentMonth(month);
        setCurrentYear(year);
        setSelectedDate(dateKey(year, month, day));

        router.get(
            '/calendar',
            {
                month: month + 1,
                year,
            },
            {
                preserveState: true,
                preserveScroll: true,
                replace: true,
            }
        );
    };

    const monthlyIncome = Number(summary.income || 0);
    const monthlyExpense = Number(summary.expense || 0);
    const monthlyBalance =
        Number(summary.balance ?? monthlyIncome - monthlyExpense);

    const formatSelectedDate = () => {
        const [year, month, day] = selectedDate.split('-').map(Number);

        return new Date(year, month - 1, day).toLocaleDateString(
            'id-ID',
            {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
            }
        );
    };

    return (
        <>
            <Head title="Financial Calendar" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Financial Calendar
                        </h1>
                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Pantau aktivitas keuangan berdasarkan tanggal.
                        </p>
                    </div>

                    <button
                        onClick={goToToday}
                        className="flex items-center justify-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-4 py-3 text-sm font-semibold text-[var(--app-text)] transition hover:border-[var(--app-primary)]"
                    >
                        <CalendarCheck size={17} />
                        Hari Ini
                    </button>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <SummaryCard
                        title="Pemasukan Bulan Ini"
                        value={monthlyIncome}
                        icon={TrendingUp}
                        color="text-emerald-600"
                        bg="bg-emerald-500/10 text-emerald-600"
                    />

                    <SummaryCard
                        title="Pengeluaran Bulan Ini"
                        value={monthlyExpense}
                        icon={TrendingDown}
                        color="text-rose-500"
                        bg="bg-rose-500/10 text-rose-500"
                    />

                    <SummaryCard
                        title="Selisih Bulan Ini"
                        value={monthlyBalance}
                        icon={Wallet}
                        color={
                            monthlyBalance >= 0
                                ? 'text-emerald-600'
                                : 'text-rose-500'
                        }
                        bg="bg-teal-500/10 text-teal-600"
                    />
                </div>

                {/* Calendar */}
                <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-4 sm:p-6 xl:col-span-2">
                        {/* Calendar Header */}
                        <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <h2 className="text-xl font-bold text-[var(--app-text)]">
                                    {MONTHS[currentMonth]} {currentYear}
                                </h2>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Kalender aktivitas keuangan
                                </p>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    onClick={() => goToMonth(-1)}
                                    className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
                                >
                                    <ChevronLeft size={19} />
                                </button>

                                <button
                                    onClick={() => goToMonth(1)}
                                    className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:text-[var(--app-primary)]"
                                >
                                    <ChevronRight size={19} />
                                </button>
                            </div>
                        </div>

                        {/* Legend */}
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

                        {/* Weekdays */}
                        <div className="mb-2 grid grid-cols-7 gap-1 sm:gap-2">
                            {DAYS.map((day) => (
                                <div
                                    key={day}
                                    className="py-2 text-center text-xs font-bold text-[var(--app-muted)]"
                                >
                                    {day}
                                </div>
                            ))}
                        </div>

                        {/* Dates */}
                        <div className="grid grid-cols-7 gap-1 sm:gap-2">
                            {calendarCells.map((day, index) => {
                                if (!day) {
                                    return (
                                        <div
                                            key={`empty-${index}`}
                                            className="min-h-[75px] rounded-xl sm:min-h-[105px]"
                                        />
                                    );
                                }

                                const key = dateKey(
                                    currentYear,
                                    currentMonth,
                                    day
                                );

                                const dayData = transactionMap[key];
                                const hasIncome = dayData?.income > 0;
                                const hasExpense = dayData?.expense > 0;

                                const isSelected = selectedDate === key;

                                const isToday =
                                    today.getFullYear() === currentYear &&
                                    today.getMonth() === currentMonth &&
                                    today.getDate() === day;

                                return (
                                    <button
                                        key={key}
                                        onClick={() => setSelectedDate(key)}
                                        className={`flex min-h-[75px] flex-col items-center rounded-xl border p-1.5 text-center transition sm:min-h-[105px] sm:p-2 ${
                                            isSelected
                                                ? 'border-[var(--app-primary)] bg-[var(--app-primary)]/10'
                                                : 'border-[var(--app-border)] bg-[var(--app-bg)] hover:border-[var(--app-primary)]'
                                        }`}
                                    >
                                        <span
                                            className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                                                isToday
                                                    ? 'bg-[var(--app-primary)] text-white'
                                                    : 'text-[var(--app-text)]'
                                            }`}
                                        >
                                            {day}
                                        </span>

                                        <div className="mt-2 flex flex-col items-center gap-1">
                                            {hasIncome && (
                                                <span className="w-full max-w-[65px] truncate rounded bg-emerald-500/10 px-1 py-0.5 text-[8px] font-bold text-emerald-600 sm:text-[9px]">
                                                    +{formatCurrency(
                                                        dayData.income
                                                    )}
                                                </span>
                                            )}

                                            {hasExpense && (
                                                <span className="w-full max-w-[65px] truncate rounded bg-rose-500/10 px-1 py-0.5 text-[8px] font-bold text-rose-500 sm:text-[9px]">
                                                    -{formatCurrency(
                                                        dayData.expense
                                                    )}
                                                </span>
                                            )}
                                        </div>
                                    </button>
                                );
                            })}
                        </div>

                        <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--app-border)] pt-4 text-xs text-[var(--app-muted)]">
                            <span>
                                {transactions.length} transaksi ditampilkan
                            </span>
                            <span>
                                Pilih tanggal untuk melihat detail transaksi.
                            </span>
                        </div>
                    </div>

                    {/* Daily Details */}
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="mb-5">
                            <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--app-primary)]/10 text-[var(--app-primary)]">
                                <CalendarDays size={22} />
                            </div>

                            <h2 className="font-bold text-[var(--app-text)]">
                                Detail Harian
                            </h2>

                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                {formatSelectedDate()}
                            </p>
                        </div>

                        <div className="mb-5 grid grid-cols-2 gap-3">
                            <div className="rounded-xl bg-emerald-500/10 p-3">
                                <p className="text-[10px] font-medium text-emerald-600">
                                    Pemasukan
                                </p>
                                <p className="mt-1 text-sm font-bold text-emerald-600">
                                    {formatCurrency(selectedIncome)}
                                </p>
                            </div>

                            <div className="rounded-xl bg-rose-500/10 p-3">
                                <p className="text-[10px] font-medium text-rose-500">
                                    Pengeluaran
                                </p>
                                <p className="mt-1 text-sm font-bold text-rose-500">
                                    {formatCurrency(selectedExpense)}
                                </p>
                            </div>
                        </div>

                        <div className="mb-4 flex items-center justify-between">
                            <h3 className="text-sm font-bold text-[var(--app-text)]">
                                Daftar Transaksi
                            </h3>
                            <span className="rounded-full bg-[var(--app-bg)] px-2.5 py-1 text-[10px] font-semibold text-[var(--app-muted)]">
                                {selectedTransactions.length} transaksi
                            </span>
                        </div>

                        {selectedTransactions.length > 0 ? (
                            <div className="space-y-3">
                                {selectedTransactions.map((transaction) => (
                                    <div
                                        key={transaction.id}
                                        className="flex items-start gap-3 rounded-xl border border-[var(--app-border)] p-3"
                                    >
                                        <div
                                            className={`rounded-lg p-2 ${
                                                transaction.type === 'income'
                                                    ? 'bg-emerald-500/10 text-emerald-600'
                                                    : 'bg-rose-500/10 text-rose-500'
                                            }`}
                                        >
                                            {transaction.type === 'income' ? (
                                                <ArrowDownLeft size={17} />
                                            ) : (
                                                <ArrowUpRight size={17} />
                                            )}
                                        </div>

                                        <div className="min-w-0 flex-1">
                                            <p className="truncate text-sm font-semibold text-[var(--app-text)]">
                                                {transaction.title}
                                            </p>
                                            <p className="mt-1 text-[10px] text-[var(--app-muted)]">
                                                {transaction.category?.name ||
                                                    'Tanpa kategori'}
                                            </p>
                                        </div>

                                        <p
                                            className={`shrink-0 text-xs font-bold ${
                                                transaction.type === 'income'
                                                    ? 'text-emerald-600'
                                                    : 'text-rose-500'
                                            }`}
                                        >
                                            {transaction.type === 'income'
                                                ? '+'
                                                : '-'}
                                            {formatCurrency(
                                                transaction.amount
                                            )}
                                        </p>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="rounded-xl border border-dashed border-[var(--app-border)] px-4 py-10 text-center">
                                <Clock
                                    size={25}
                                    className="mx-auto mb-3 text-[var(--app-muted)]"
                                />
                                <p className="text-sm font-semibold text-[var(--app-text)]">
                                    Tidak ada transaksi
                                </p>
                                <p className="mt-1 text-xs text-[var(--app-muted)]">
                                    Belum ada aktivitas keuangan pada tanggal
                                    ini.
                                </p>
                            </div>
                        )}

                        <button
                            onClick={() =>
                                router.get('/transactions', {
                                    date: selectedDate,
                                })
                            }
                            className="mt-5 w-full rounded-xl border border-[var(--app-primary)]/30 bg-[var(--app-primary)]/5 px-4 py-3 text-xs font-semibold text-[var(--app-primary)] transition hover:bg-[var(--app-primary)]/10"
                        >
                            Lihat Transaksi pada Tanggal Ini
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Financial Calendar">{page}</MainLayout>
);
