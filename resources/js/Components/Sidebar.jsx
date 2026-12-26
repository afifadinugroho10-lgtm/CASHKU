import { Link, usePage } from '@inertiajs/react';
import {
    LayoutDashboard,
    ArrowLeftRight,
    Wallet,
    Tags,
    Target,
    ChartNoAxesCombined,
    CreditCard,
    Repeat,
    CalendarDays,
    Lightbulb,
    Bell,
    Settings,
    CircleHelp,
    X,
    ChevronRight,
} from 'lucide-react';
import CashkuLogo from './CashkuLogo';

const menuGroups = [
    {
        title: 'MENU UTAMA',
        items: [
            { label: 'Dashboard', icon: LayoutDashboard, href: '/' },
            { label: 'Transaksi', icon: ArrowLeftRight, href: '/transactions' },
            { label: 'Dompet Saya', icon: Wallet, href: '/wallets' },
            { label: 'Kategori', icon: Tags, href: '/categories' },
        ],
    },
    {
        title: 'PERENCANAAN',
        items: [
            { label: 'Anggaran', icon: Target, href: '/budgets' },
            { label: 'Target Tabungan', icon: Wallet, href: '/savings' },
            { label: 'Laporan', icon: ChartNoAxesCombined, href: '/reports' },
            { label: 'Utang & Piutang', icon: CreditCard, href: '/debts' },
            { label: 'Transaksi Rutin', icon: Repeat, href: '/recurring' },
        ],
    },
    {
        title: 'LAINNYA',
        items: [
            { label: 'Kalender Keuangan', icon: CalendarDays, href: '/calendar' },
            { label: 'Insight Keuangan', icon: Lightbulb, href: '/insights' },
            { label: 'Notifikasi', icon: Bell, href: '/notifications' },
            { label: 'Pengaturan', icon: Settings, href: '/settings' },
        ],
    },
];

export default function Sidebar({ mobileOpen, setMobileOpen }) {
    const { url } = usePage();

    const isActive = (href) => {
        if (href === '/') return url === '/';
        return url === href || url.startsWith(`${href}?`);
    };

    return (
        <>
            {mobileOpen && (
                <div
                    className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden"
                    onClick={() => setMobileOpen(false)}
                />
            )}

            <aside
                className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[var(--app-border)] bg-[var(--app-card)] transition-transform duration-300 ${
                    mobileOpen ? 'translate-x-0' : '-translate-x-full'
                } lg:translate-x-0`}
            >
                {/* Logo */}
                <div className="flex h-20 items-center justify-between border-b border-[var(--app-border)] px-6">
                    <Link
                        href="/"
                        onClick={() => setMobileOpen(false)}
                        className="flex items-center"
                    >
                        <CashkuLogo animated={false} size={40} />
                    </Link>

                    <button
                        type="button"
                        onClick={() => setMobileOpen(false)}
                        className="text-[var(--app-muted)] lg:hidden"
                    >
                        <X size={22} />
                    </button>
                </div>

                {/* Navigation */}
                <div className="flex-1 space-y-7 overflow-y-auto px-5 py-7">
                    {menuGroups.map((group) => (
                        <div key={group.title}>
                            <p className="mb-3 px-3 text-[10px] font-bold tracking-[2px] text-[var(--app-muted)]">
                                {group.title}
                            </p>

                            <div className="space-y-1.5">
                                {group.items.map((item) => {
                                    const active = isActive(item.href);
                                    const Icon = item.icon;

                                    return (
                                        <Link
                                            key={item.label}
                                            href={item.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`group flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition-all duration-200 ${
                                                active
                                                    ? 'bg-[#E1F5F0] text-[#087F70] dark:bg-[#254B48] dark:text-[#69D8C4]'
                                                    : 'text-[var(--app-muted)] hover:bg-[#F1F6F7] hover:text-[#243746] dark:hover:bg-[#2A414B] dark:hover:text-white'
                                            }`}
                                        >
                                            <span className="flex items-center gap-3">
                                                <Icon size={19} strokeWidth={active ? 2.4 : 1.8} />
                                                {item.label}
                                            </span>

                                            {active && (
                                                <ChevronRight size={16} />
                                            )}
                                        </Link>
                                    );
                                })}
                            </div>
                        </div>
                    ))}
                </div>

                {/* Help section */}
                <div className="border-t border-[var(--app-border)] p-5">
                    <div className="rounded-2xl border border-[#D8EEE9] bg-[#F0F9F7] p-4 dark:border-[#345B56] dark:bg-[#25413F]">
                        <div className="mb-2 flex items-center gap-2 text-[#0F9D8A]">
                            <CircleHelp size={18} />
                            <span className="text-sm font-semibold">
                                Butuh bantuan?
                            </span>
                        </div>

                        <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                            Kelola keuanganmu dengan lebih teratur bersama CASHKU.
                        </p>
                    </div>

                    <p className="mt-5 text-center text-[10px] text-[var(--app-muted)]">
                        CASHKU v1.0.0
                    </p>
                </div>
            </aside>
        </>
    );
}