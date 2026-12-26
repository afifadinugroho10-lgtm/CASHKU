
import { useMemo, useState } from 'react';
import { Head, router } from '@inertiajs/react';
import {
    Bell,
    Check,
    CheckCheck,
    Trash2,
    CalendarDays,
    Wallet,
    AlertTriangle,
    CheckCircle2,
    Info,
    Clock,
    ArrowDownLeft,
    ArrowUpRight,
    Target,
    RefreshCw,
    Search,
    BellRing,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';

const notificationIcons = {
    debt: AlertTriangle,
    receivable: Wallet,
    savings: Target,
    recurring: RefreshCw,
    income: ArrowDownLeft,
    expense: ArrowUpRight,
    reminder: CalendarDays,
    success: CheckCircle2,
    info: Info,
    default: Bell,
};

const notificationColors = {
    debt: 'bg-rose-500/10 text-rose-500',
    receivable: 'bg-emerald-500/10 text-emerald-600',
    savings: 'bg-blue-500/10 text-blue-500',
    recurring: 'bg-violet-500/10 text-violet-500',
    income: 'bg-emerald-500/10 text-emerald-600',
    expense: 'bg-rose-500/10 text-rose-500',
    reminder: 'bg-amber-500/10 text-amber-600',
    success: 'bg-emerald-500/10 text-emerald-600',
    info: 'bg-[var(--app-primary)]/10 text-[var(--app-primary)]',
    default: 'bg-[var(--app-primary)]/10 text-[var(--app-primary)]',
};

function formatDate(date) {
    if (!date) return '-';

    const parsed = new Date(date);

    if (Number.isNaN(parsed.getTime())) return '-';

    return parsed.toLocaleString('id-ID', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
    });
}

function getRelativeDate(date) {
    if (!date) return '';

    const timestamp = new Date(date).getTime();

    if (Number.isNaN(timestamp)) return '';

    const difference = Date.now() - timestamp;
    const minutes = Math.floor(difference / 60000);

    if (minutes < 1) return 'Baru saja';
    if (minutes < 60) return `${minutes} menit lalu`;

    const hours = Math.floor(minutes / 60);

    if (hours < 24) return `${hours} jam lalu`;

    const days = Math.floor(hours / 24);

    if (days < 7) return `${days} hari lalu`;

    return formatDate(date);
}

export default function Index({
    notifications = [],
    summary = {},
}) {
    const [activeTab, setActiveTab] = useState('all');
    const [search, setSearch] = useState('');

    const unreadCount =
        Number(summary.unread_count) ||
        notifications.filter((item) => !item.read_at).length;

    const readCount =
        Number(summary.read_count) ||
        notifications.filter((item) => Boolean(item.read_at)).length;

    const filteredNotifications = useMemo(() => {
        return notifications.filter((item) => {
            const matchesSearch = (
                `${item.title || ''} ${item.message || ''}`
            )
                .toLowerCase()
                .includes(search.toLowerCase());

            const isRead = Boolean(item.read_at);

            const matchesTab =
                activeTab === 'all' ||
                (activeTab === 'unread' && !isRead) ||
                (activeTab === 'read' && isRead);

            return matchesSearch && matchesTab;
        });
    }, [notifications, search, activeTab]);

    const markAsRead = (notification) => {
        if (notification.read_at) return;

        router.patch(
            `/notifications/${notification.id}/read`,
            {},
            { preserveScroll: true }
        );
    };

    const markAllAsRead = () => {
        if (unreadCount === 0) return;

        router.patch(
            '/notifications/read-all',
            {},
            { preserveScroll: true }
        );
    };

    const deleteNotification = (notification) => {
        if (
            !window.confirm(
                `Hapus notifikasi "${notification.title}"?`
            )
        ) {
            return;
        }

        router.delete(`/notifications/${notification.id}`, {
            preserveScroll: true,
        });
    };

    const clearReadNotifications = () => {
        if (readCount === 0) return;

        if (
            !window.confirm(
                'Hapus semua notifikasi yang sudah dibaca?'
            )
        ) {
            return;
        }

        router.delete('/notifications/clear-read', {
            preserveScroll: true,
        });
    };

    const renderNotification = (notification) => {
        const type = notification.type || 'default';

        const Icon =
            notificationIcons[type] || notificationIcons.default;

        const color =
            notificationColors[type] || notificationColors.default;

        const isRead = Boolean(notification.read_at);

        return (
            <div
                key={notification.id}
                className={`group flex flex-col gap-4 p-5 transition hover:bg-[var(--app-bg)]/60 sm:flex-row sm:items-start ${
                    !isRead ? 'bg-[var(--app-primary)]/[0.035]' : ''
                }`}
            >
                <div className="flex min-w-0 flex-1 items-start gap-3">
                    <div
                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${color}`}
                    >
                        <Icon size={21} />
                    </div>

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-bold text-[var(--app-text)]">
                                {notification.title}
                            </h3>

                            {!isRead && (
                                <span className="h-2 w-2 rounded-full bg-[var(--app-primary)]" />
                            )}
                        </div>

                        <p className="mt-1 text-sm leading-relaxed text-[var(--app-muted)]">
                            {notification.message}
                        </p>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] text-[var(--app-muted)]">
                            <span className="flex items-center gap-1">
                                <Clock size={12} />
                                {getRelativeDate(notification.created_at)}
                            </span>

                            <span className="hidden sm:inline">•</span>

                            <span>
                                {formatDate(notification.created_at)}
                            </span>

                            {isRead && (
                                <span className="flex items-center gap-1 text-emerald-600">
                                    <CheckCircle2 size={12} />
                                    Sudah dibaca
                                </span>
                            )}
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-2 sm:opacity-0 sm:transition group-hover:opacity-100">
                    {!isRead && (
                        <button
                            onClick={() => markAsRead(notification)}
                            className="flex items-center gap-1.5 rounded-lg border border-[var(--app-border)] px-3 py-2 text-xs font-semibold text-[var(--app-primary)] transition hover:bg-[var(--app-primary)]/10"
                            title="Tandai sudah dibaca"
                        >
                            <Check size={14} />
                            <span className="sm:hidden">
                                Sudah dibaca
                            </span>
                        </button>
                    )}

                    <button
                        onClick={() => deleteNotification(notification)}
                        className="rounded-lg border border-[var(--app-border)] p-2 text-[var(--app-muted)] transition hover:border-rose-500/30 hover:text-rose-500"
                        title="Hapus notifikasi"
                    >
                        <Trash2 size={15} />
                    </button>
                </div>
            </div>
        );
    };

    return (
        <>
            <Head title="Notifications" />

            <div className="space-y-7">
                {/* Header */}
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div>
                        <h1 className="text-2xl font-bold text-[var(--app-text)]">
                            Notifications
                        </h1>

                        <p className="mt-1 text-sm text-[var(--app-muted)]">
                            Pusat informasi dan pengingat aktivitas keuangan.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                        <button
                            onClick={markAllAsRead}
                            disabled={unreadCount === 0}
                            className="flex items-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-4 py-3 text-xs font-semibold text-[var(--app-text)] transition hover:border-[var(--app-primary)] disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <CheckCheck size={16} />
                            Tandai Semua Dibaca
                        </button>

                        <button
                            onClick={clearReadNotifications}
                            disabled={readCount === 0}
                            className="flex items-center gap-2 rounded-xl border border-[var(--app-border)] bg-[var(--app-card)] px-4 py-3 text-xs font-semibold text-rose-500 transition hover:border-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                            <Trash2 size={16} />
                            Hapus yang Dibaca
                        </button>
                    </div>
                </div>

                {/* Summary */}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Total Notifikasi
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-[var(--app-text)]">
                                    {notifications.length}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-[var(--app-primary)]/10 p-3 text-[var(--app-primary)]">
                                <Bell size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Belum Dibaca
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-amber-600">
                                    {unreadCount}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-amber-500/10 p-3 text-amber-600">
                                <BellRing size={23} />
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-[var(--app-muted)]">
                                    Sudah Dibaca
                                </p>

                                <h2 className="mt-2 text-2xl font-bold text-emerald-600">
                                    {readCount}
                                </h2>
                            </div>

                            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-600">
                                <CheckCircle2 size={23} />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Notification List */}
                <div className="overflow-hidden rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)]">
                    <div className="space-y-4 border-b border-[var(--app-border)] p-5">
                        <div>
                            <h2 className="font-bold text-[var(--app-text)]">
                                Semua Notifikasi
                            </h2>

                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                Kelola semua pemberitahuan CASHKU.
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
                                placeholder="Cari notifikasi..."
                                className="w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] py-3 pl-10 pr-4 text-sm text-[var(--app-text)] outline-none focus:border-[var(--app-primary)]"
                            />
                        </div>

                        <div className="flex flex-wrap gap-2">
                            {[
                                { value: 'all', label: 'Semua' },
                                { value: 'unread', label: 'Belum Dibaca' },
                                { value: 'read', label: 'Sudah Dibaca' },
                            ].map((tab) => (
                                <button
                                    key={tab.value}
                                    onClick={() => setActiveTab(tab.value)}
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

                    {filteredNotifications.length > 0 ? (
                        <div className="divide-y divide-[var(--app-border)]">
                            {filteredNotifications.map(
                                renderNotification
                            )}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center px-5 py-16 text-center">
                            <div className="mb-4 rounded-2xl bg-[var(--app-primary)]/10 p-5 text-[var(--app-primary)]">
                                <Bell size={32} />
                            </div>

                            <h3 className="font-semibold text-[var(--app-text)]">
                                Tidak ada notifikasi
                            </h3>

                            <p className="mt-2 max-w-sm text-sm text-[var(--app-muted)]">
                                {activeTab === 'unread'
                                    ? 'Semua notifikasi sudah dibaca.'
                                    : activeTab === 'read'
                                      ? 'Belum ada notifikasi yang dibaca.'
                                      : 'Notifikasi akan muncul ketika ada informasi atau pengingat baru.'}
                            </p>
                        </div>
                    )}
                </div>

                {/* Information */}
                <div className="flex items-start gap-3 rounded-2xl border border-[var(--app-primary)]/20 bg-[var(--app-primary)]/5 p-4">
                    <Info
                        size={19}
                        className="mt-0.5 shrink-0 text-[var(--app-primary)]"
                    />

                    <p className="text-xs leading-relaxed text-[var(--app-muted)]">
                        Notifikasi akan dibuat oleh sistem berdasarkan
                        aktivitas dan jadwal keuangan. Pengingat otomatis
                        membutuhkan proses backend terjadwal agar dapat
                        berjalan secara konsisten.
                    </p>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Notifications">{page}</MainLayout>
);
