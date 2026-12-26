
import { useState } from 'react';
import { Head, useForm, usePage, router } from '@inertiajs/react';
import {
    User,
    ShieldCheck,
    Palette,
    Globe,
    Bell,
    Lock,
    Save,
    Camera,
    Mail,
    CalendarDays,
    Clock,
    Wallet,
    Moon,
    Sun,
    Monitor,
    Info,
    CheckCircle2,
    Eye,
    EyeOff,
    KeyRound,
} from 'lucide-react';

import MainLayout from '../../Layouts/MainLayout';

export default function Index({
    settings = {},
}) {
    const { auth } = usePage().props;
    const user = auth?.user || {};

    const [activeTab, setActiveTab] = useState('profile');
    const [showPassword, setShowPassword] = useState(false);
    const [showNewPassword, setShowNewPassword] = useState(false);

    const profileForm = useForm({
        name: user.name || '',
        email: user.email || '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    const preferenceForm = useForm({
        currency: settings.currency || 'IDR',
        date_format: settings.date_format || 'd/m/Y',
        timezone: settings.timezone || 'Asia/Jakarta',
        language: settings.language || 'id',
        notifications_enabled: settings.notifications_enabled ?? true,
    });

    const saveProfile = (e) => {
        e.preventDefault();

        profileForm.put('/settings/profile', {
            preserveScroll: true,
        });
    };

    const savePassword = (e) => {
        e.preventDefault();

        passwordForm.put('/settings/password', {
            preserveScroll: true,
            onSuccess: () => {
                passwordForm.reset();
            },
        });
    };

    const savePreferences = (e) => {
        e.preventDefault();

        preferenceForm.put('/settings/preferences', {
            preserveScroll: true,
        });
    };

    const tabs = [
        { id: 'profile', label: 'Profil Akun', icon: User },
        { id: 'preferences', label: 'Preferensi', icon: Palette },
        { id: 'security', label: 'Keamanan', icon: ShieldCheck },
        { id: 'about', label: 'Tentang Aplikasi', icon: Info },
    ];

    const inputClass =
        'w-full rounded-xl border border-[var(--app-border)] bg-[var(--app-bg)] px-4 py-3 text-sm text-[var(--app-text)] outline-none transition placeholder:text-[var(--app-muted)] focus:border-[var(--app-primary)]';

    const labelClass =
        'mb-2 block text-sm font-semibold text-[var(--app-text)]';

    const SectionTitle = ({ title, description }) => (
        <div className="mb-6">
            <h2 className="text-lg font-bold text-[var(--app-text)]">
                {title}
            </h2>
            <p className="mt-1 text-sm text-[var(--app-muted)]">
                {description}
            </p>
        </div>
    );

    const SaveButton = ({ processing, children = 'Simpan Perubahan' }) => (
        <button
            type="submit"
            disabled={processing}
            className="flex items-center justify-center gap-2 rounded-xl bg-[var(--app-primary)] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[var(--app-primary-hover)] disabled:opacity-50"
        >
            <Save size={16} />
            {processing ? 'Menyimpan...' : children}
        </button>
    );

    return (
        <>
            <Head title="Settings" />

            <div className="space-y-7">
                {/* Header */}
                <div>
                    <h1 className="text-2xl font-bold text-[var(--app-text)]">
                        Settings
                    </h1>
                    <p className="mt-1 text-sm text-[var(--app-muted)]">
                        Atur akun dan preferensi penggunaan CASHKU.
                    </p>
                </div>

                <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
                    {/* Sidebar Settings */}
                    <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-3">
                        <div className="mb-4 border-b border-[var(--app-border)] px-3 py-4">
                            <div className="flex items-center gap-3">
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--app-primary)] text-lg font-bold text-white">
                                    {(user.name || 'U')
                                        .charAt(0)
                                        .toUpperCase()}
                                </div>

                                <div className="min-w-0">
                                    <p className="truncate text-sm font-bold text-[var(--app-text)]">
                                        {user.name || 'Pengguna'}
                                    </p>
                                    <p className="truncate text-xs text-[var(--app-muted)]">
                                        {user.email || '-'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        <div className="space-y-1">
                            {tabs.map((tab) => {
                                const Icon = tab.icon;

                                return (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                                            activeTab === tab.id
                                                ? 'bg-[var(--app-primary)]/10 text-[var(--app-primary)]'
                                                : 'text-[var(--app-muted)] hover:bg-[var(--app-bg)] hover:text-[var(--app-text)]'
                                        }`}
                                    >
                                        <Icon size={18} />
                                        {tab.label}
                                    </button>
                                );
                            })}
                        </div>
                    </div>

                    {/* Content */}
                    <div className="min-w-0 lg:col-span-3">
                        <div className="rounded-2xl border border-[var(--app-border)] bg-[var(--app-card)] p-5 sm:p-7">

                            {/* PROFILE */}
                            {activeTab === 'profile' && (
                                <form onSubmit={saveProfile}>
                                    <SectionTitle
                                        title="Profil Akun"
                                        description="Kelola informasi pribadi akun CASHKU."
                                    />

                                    <div className="mb-7 flex items-center gap-4">
                                        <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-[var(--app-primary)]/10 text-3xl font-bold text-[var(--app-primary)]">
                                            {(user.name || 'U')
                                                .charAt(0)
                                                .toUpperCase()}
                                        </div>

                                        <div>
                                            <h3 className="font-bold text-[var(--app-text)]">
                                                {user.name || 'Pengguna'}
                                            </h3>
                                            <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                Profil pengguna CASHKU
                                            </p>
                                            <p className="mt-2 text-xs text-[var(--app-muted)]">
                                                Avatar mengikuti inisial nama akun.
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid gap-5 sm:grid-cols-2">
                                        <div>
                                            <label className={labelClass}>
                                                Nama Lengkap
                                            </label>
                                            <div className="relative">
                                                <User
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <input
                                                    value={profileForm.data.name}
                                                    onChange={(e) =>
                                                        profileForm.setData(
                                                            'name',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10`}
                                                    placeholder="Nama lengkap"
                                                    required
                                                />
                                            </div>
                                            {profileForm.errors.name && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {profileForm.errors.name}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Email
                                            </label>
                                            <div className="relative">
                                                <Mail
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <input
                                                    type="email"
                                                    value={profileForm.data.email}
                                                    onChange={(e) =>
                                                        profileForm.setData(
                                                            'email',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10`}
                                                    placeholder="email@example.com"
                                                    required
                                                />
                                            </div>
                                            {profileForm.errors.email && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {profileForm.errors.email}
                                                </p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="mt-7 border-t border-[var(--app-border)] pt-6">
                                        <SaveButton
                                            processing={profileForm.processing}
                                        />
                                    </div>
                                </form>
                            )}

                            {/* PREFERENCES */}
                            {activeTab === 'preferences' && (
                                <form onSubmit={savePreferences}>
                                    <SectionTitle
                                        title="Preferensi Aplikasi"
                                        description="Sesuaikan format dan pengalaman penggunaan aplikasi."
                                    />

                                    <div className="space-y-6">
                                        <div>
                                            <label className={labelClass}>
                                                Mata Uang
                                            </label>
                                            <div className="relative">
                                                <Wallet
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <select
                                                    value={preferenceForm.data.currency}
                                                    onChange={(e) =>
                                                        preferenceForm.setData(
                                                            'currency',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10`}
                                                >
                                                    <option value="IDR">
                                                        Rupiah (IDR)
                                                    </option>
                                                </select>
                                            </div>
                                            <p className="mt-2 text-xs text-[var(--app-muted)]">
                                                CASHKU saat ini menggunakan Rupiah sebagai mata uang utama.
                                            </p>
                                        </div>

                                        <div className="grid gap-5 sm:grid-cols-2">
                                            <div>
                                                <label className={labelClass}>
                                                    Format Tanggal
                                                </label>
                                                <div className="relative">
                                                    <CalendarDays
                                                        size={17}
                                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                    />
                                                    <select
                                                        value={preferenceForm.data.date_format}
                                                        onChange={(e) =>
                                                            preferenceForm.setData(
                                                                'date_format',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                    >
                                                        <option value="d/m/Y">
                                                            24/12/2026
                                                        </option>
                                                        <option value="Y-m-d">
                                                            2026-12-24
                                                        </option>
                                                        <option value="d-m-Y">
                                                            24-12-2026
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>

                                            <div>
                                                <label className={labelClass}>
                                                    Zona Waktu
                                                </label>
                                                <div className="relative">
                                                    <Clock
                                                        size={17}
                                                        className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                    />
                                                    <select
                                                        value={preferenceForm.data.timezone}
                                                        onChange={(e) =>
                                                            preferenceForm.setData(
                                                                'timezone',
                                                                e.target.value
                                                            )
                                                        }
                                                        className={`${inputClass} pl-10`}
                                                    >
                                                        <option value="Asia/Jakarta">
                                                            WIB - Jakarta
                                                        </option>
                                                        <option value="Asia/Makassar">
                                                            WITA - Makassar
                                                        </option>
                                                        <option value="Asia/Jayapura">
                                                            WIT - Jayapura
                                                        </option>
                                                    </select>
                                                </div>
                                            </div>
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Bahasa
                                            </label>
                                            <div className="relative">
                                                <Globe
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <select
                                                    value={preferenceForm.data.language}
                                                    onChange={(e) =>
                                                        preferenceForm.setData(
                                                            'language',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10`}
                                                >
                                                    <option value="id">
                                                        Bahasa Indonesia
                                                    </option>
                                                </select>
                                            </div>
                                        </div>

                                        <div className="flex items-center justify-between gap-4 rounded-xl border border-[var(--app-border)] p-4">
                                            <div className="flex items-start gap-3">
                                                <Bell
                                                    size={19}
                                                    className="mt-0.5 text-[var(--app-primary)]"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-[var(--app-text)]">
                                                        Notifikasi Aplikasi
                                                    </p>
                                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                        Izinkan pengingat dan pemberitahuan keuangan.
                                                    </p>
                                                </div>
                                            </div>

                                            <button
                                                type="button"
                                                role="switch"
                                                aria-checked={preferenceForm.data.notifications_enabled}
                                                onClick={() =>
                                                    preferenceForm.setData(
                                                        'notifications_enabled',
                                                        !preferenceForm.data.notifications_enabled
                                                    )
                                                }
                                                className={`relative h-6 w-11 shrink-0 rounded-full transition ${
                                                    preferenceForm.data.notifications_enabled
                                                        ? 'bg-[var(--app-primary)]'
                                                        : 'bg-gray-400'
                                                }`}
                                            >
                                                <span
                                                    className={`absolute top-1 h-4 w-4 rounded-full bg-white transition ${
                                                        preferenceForm.data.notifications_enabled
                                                            ? 'left-6'
                                                            : 'left-1'
                                                    }`}
                                                />
                                            </button>
                                        </div>
                                    </div>

                                    <div className="mt-7 border-t border-[var(--app-border)] pt-6">
                                        <SaveButton
                                            processing={preferenceForm.processing}
                                        />
                                    </div>
                                </form>
                            )}

                            {/* SECURITY */}
                            {activeTab === 'security' && (
                                <form onSubmit={savePassword}>
                                    <SectionTitle
                                        title="Keamanan Akun"
                                        description="Perbarui kata sandi untuk menjaga keamanan akun."
                                    />

                                    <div className="space-y-5">
                                        <div>
                                            <label className={labelClass}>
                                                Password Saat Ini
                                            </label>
                                            <div className="relative">
                                                <Lock
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <input
                                                    type={showPassword ? 'text' : 'password'}
                                                    value={passwordForm.data.current_password}
                                                    onChange={(e) =>
                                                        passwordForm.setData(
                                                            'current_password',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10 pr-12`}
                                                    placeholder="Masukkan password saat ini"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowPassword(!showPassword)
                                                    }
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                >
                                                    {showPassword ? (
                                                        <EyeOff size={17} />
                                                    ) : (
                                                        <Eye size={17} />
                                                    )}
                                                </button>
                                            </div>
                                            {passwordForm.errors.current_password && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {passwordForm.errors.current_password}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Password Baru
                                            </label>
                                            <div className="relative">
                                                <KeyRound
                                                    size={17}
                                                    className="absolute left-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                />
                                                <input
                                                    type={showNewPassword ? 'text' : 'password'}
                                                    value={passwordForm.data.password}
                                                    onChange={(e) =>
                                                        passwordForm.setData(
                                                            'password',
                                                            e.target.value
                                                        )
                                                    }
                                                    className={`${inputClass} pl-10 pr-12`}
                                                    placeholder="Masukkan password baru"
                                                    required
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        setShowNewPassword(!showNewPassword)
                                                    }
                                                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--app-muted)]"
                                                >
                                                    {showNewPassword ? (
                                                        <EyeOff size={17} />
                                                    ) : (
                                                        <Eye size={17} />
                                                    )}
                                                </button>
                                            </div>
                                            {passwordForm.errors.password && (
                                                <p className="mt-1 text-xs text-rose-500">
                                                    {passwordForm.errors.password}
                                                </p>
                                            )}
                                        </div>

                                        <div>
                                            <label className={labelClass}>
                                                Konfirmasi Password Baru
                                            </label>
                                            <input
                                                type="password"
                                                value={passwordForm.data.password_confirmation}
                                                onChange={(e) =>
                                                    passwordForm.setData(
                                                        'password_confirmation',
                                                        e.target.value
                                                    )
                                                }
                                                className={inputClass}
                                                placeholder="Ulangi password baru"
                                                required
                                            />
                                        </div>
                                    </div>

                                    <div className="mt-7 border-t border-[var(--app-border)] pt-6">
                                        <SaveButton
                                            processing={passwordForm.processing}
                                            children="Perbarui Password"
                                        />
                                    </div>
                                </form>
                            )}

                            {/* ABOUT */}
                            {activeTab === 'about' && (
                                <div>
                                    <SectionTitle
                                        title="Tentang CASHKU"
                                        description="Informasi mengenai aplikasi pengelolaan keuangan pribadi."
                                    />

                                    <div className="rounded-2xl bg-[var(--app-primary)]/5 p-6 text-center">
                                        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-[var(--app-primary)] text-white">
                                            <Wallet size={30} />
                                        </div>

                                        <h2 className="mt-4 text-2xl font-black tracking-wide text-[var(--app-text)]">
                                            CASHKU
                                        </h2>

                                        <p className="mt-2 text-sm text-[var(--app-muted)]">
                                            Take Control of Your Money.
                                        </p>

                                        <span className="mt-4 inline-flex rounded-full bg-[var(--app-primary)]/10 px-4 py-1.5 text-xs font-semibold text-[var(--app-primary)]">
                                            Version 1.0.0
                                        </span>
                                    </div>

                                    <div className="mt-6 space-y-4">
                                        {[
                                            {
                                                title: 'Pengelolaan Transaksi',
                                                description: 'Catat pemasukan dan pengeluaran secara terstruktur.',
                                            },
                                            {
                                                title: 'Manajemen Dompet',
                                                description: 'Kelola beberapa sumber saldo dalam satu aplikasi.',
                                            },
                                            {
                                                title: 'Analisis Keuangan',
                                                description: 'Pantau kondisi keuangan melalui laporan dan insight.',
                                            },
                                            {
                                                title: 'Target Tabungan',
                                                description: 'Buat dan pantau perkembangan tujuan tabungan.',
                                            },
                                            {
                                                title: 'Privasi Data',
                                                description: 'Data keuangan setiap pengguna dipisahkan berdasarkan akun.',
                                            },
                                        ].map((item, index) => (
                                            <div
                                                key={index}
                                                className="flex items-start gap-3 border-b border-[var(--app-border)] pb-4 last:border-0"
                                            >
                                                <CheckCircle2
                                                    size={19}
                                                    className="mt-0.5 shrink-0 text-[var(--app-primary)]"
                                                />
                                                <div>
                                                    <p className="text-sm font-semibold text-[var(--app-text)]">
                                                        {item.title}
                                                    </p>
                                                    <p className="mt-1 text-xs text-[var(--app-muted)]">
                                                        {item.description}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        <p className="mt-4 text-center text-xs text-[var(--app-muted)]">
                            CASHKU Personal Finance Application © 2026
                        </p>
                    </div>
                </div>
            </div>
        </>
    );
}

Index.layout = (page) => (
    <MainLayout title="Settings">{page}</MainLayout>
);
