import { router, usePage } from '@inertiajs/react';
import {
    Bell,
    LogOut,
    Menu,
    Moon,
    Search,
    Sun,
} from 'lucide-react';

export function Navbar({ theme, setTheme, setMobileOpen }) {
    const { auth } = usePage().props;
    const user = auth?.user;

    const openNotifications = () => {
        router.visit('/notifications');
    };

    return (
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-[var(--app-border)] bg-[var(--app-card)]/95 px-5 backdrop-blur-xl transition-colors duration-300 md:px-8">

            <div className="flex items-center gap-4">
                <button
                    type="button"
                    onClick={() => setMobileOpen(true)}
                    className="text-[var(--app-muted)] transition hover:text-[#0F9D8A] lg:hidden"
                >
                    <Menu size={23} />
                </button>

                <div className="hidden items-center gap-3 rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-2.5 md:flex">
                    <Search size={17} className="text-[var(--app-muted)]" />

                    <input
                        type="text"
                        placeholder="Cari sesuatu..."
                        className="w-48 bg-transparent text-sm text-[var(--app-text)] outline-none placeholder:text-[var(--app-muted)]"
                    />

                    <span className="rounded-md bg-[var(--app-card)] px-2 py-1 text-[10px] text-[var(--app-muted)]">
                        Ctrl K
                    </span>
                </div>

                <h2 className="text-sm font-semibold text-[var(--app-text)] md:hidden">
                    CASHKU
                </h2>
            </div>

            <div className="flex items-center gap-3 md:gap-4">
                {/* Theme */}
                <button
                    type="button"
                    onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
                    className="rounded-xl border border-[var(--app-border)] p-2.5 text-[var(--app-muted)] transition hover:border-[#0F9D8A] hover:text-[#0F9D8A]"
                    title="Ganti tema"
                >
                    {theme === 'dark' ? <Sun size={19} /> : <Moon size={19} />}
                </button>

                {/* Notification */}
                <button
                    type="button"
                    onClick={openNotifications}
                    className="relative cursor-pointer rounded-xl border border-[var(--app-border)] p-2.5 text-[var(--app-muted)] transition hover:border-[#0F9D8A] hover:text-[#0F9D8A]"
                    title="Buka notifikasi"
                    aria-label="Buka halaman notifikasi"
                >
                    <Bell size={19} />

                    <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-[#E15B64]" />
                </button>

                {/* Logout */}
                <button
                    type="button"
                    onClick={() => {
                        if (confirm('Yakin ingin keluar dari CASHKU?')) {
                            router.post('/logout');
                        }
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-sm font-medium text-[#E15B64] transition hover:bg-rose-50 dark:hover:bg-rose-500/10"
                    title="Logout"
                >
                    <LogOut size={18} />
                    <span className="hidden sm:inline">Logout</span>
                </button>

                {/* User profile */}
                <div className="flex items-center gap-3 border-l border-[var(--app-border)] pl-4">
                    <div className="hidden text-right sm:block">
                        <p className="text-sm font-semibold text-[var(--app-text)]">
                            {user?.name || 'Pengguna'}
                        </p>

                        <p className="text-xs text-[var(--app-muted)]">
                            Personal Account
                        </p>
                    </div>

                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#DDF5F0] font-bold text-[#087F70] dark:bg-[#254B48] dark:text-[#69D8C4]">
                        {(user?.name || 'U').charAt(0).toUpperCase()}
                    </div>
                </div>
            </div>
        </header>
    );
}