
import { Link, useForm } from '@inertiajs/react';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';

export default function Login() {
    const { data, setData, post, processing, errors } = useForm({
        email: '',
        password: '',
        remember: false,
    });

    const submit = (e) => {
        e.preventDefault();
        post('/login');
    };

    return (
        <AuthLayout
            title="Login - CASHKU"
            heading="Take Control of Your Money."
            subtitle="Masuk ke akun CASHKU kamu untuk memantau arus kas, dompet, dan laporan keuangan."
            activeTab="login"
        >
            <style>{`
                @keyframes cashkuFadeUp {
                    from {
                        opacity: 0;
                        transform: translateY(25px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes cashkuFadeIn {
                    from { opacity: 0; }
                    to { opacity: 1; }
                }

                .cashku-auth-enter {
                    animation: cashkuFadeUp 0.8s cubic-bezier(.22,1,.36,1) both;
                }

                .cashku-auth-field {
                    animation: cashkuFadeUp 0.65s ease both;
                }

                .cashku-auth-button {
                    transition: transform 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
                }

                .cashku-auth-button:hover:not(:disabled) {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 25px rgba(15,157,138,0.25);
                }

                .cashku-auth-button:active:not(:disabled) {
                    transform: scale(0.98);
                }

                @media (prefers-reduced-motion: reduce) {
                    .cashku-auth-enter,
                    .cashku-auth-field {
                        animation: none;
                    }
                }
            `}</style>

            <div className="cashku-auth-enter">
                <h2 className="text-2xl font-bold text-[#0F2A27] dark:text-white">
                    Selamat Datang
                </h2>

                <p className="mt-1.5 text-sm text-[#4C6B67] dark:text-[#9BC2BC]">
                    Masuk ke akun CASHKU kamu.
                </p>

                <form onSubmit={submit} className="mt-6 space-y-5">
                    <div
                        className="cashku-auth-field"
                        style={{ animationDelay: '0.15s' }}
                    >
                        <label className="text-sm font-medium text-[#0F2A27] dark:text-[#D8EFEA]">
                            Email
                        </label>

                        <div className="relative mt-2">
                            <Mail
                                className="absolute left-3.5 top-3.5 text-[#5D7E79] dark:text-[#86B0AA]"
                                size={18}
                            />

                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                placeholder="nama@email.com"
                                autoComplete="email"
                                className="w-full rounded-xl border border-[#0F9D8A]/25 bg-[#F4FBF9] py-3 pl-11 pr-4 text-sm text-[#0F2A27] outline-none transition focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#2A534F] dark:bg-[#0D1E1C] dark:text-white"
                            />
                        </div>

                        {errors.email && (
                            <p className="mt-2 text-xs text-rose-500">
                                {errors.email}
                            </p>
                        )}
                    </div>

                    <div
                        className="cashku-auth-field"
                        style={{ animationDelay: '0.3s' }}
                    >
                        <label className="text-sm font-medium text-[#0F2A27] dark:text-[#D8EFEA]">
                            Password
                        </label>

                        <div className="relative mt-2">
                            <Lock
                                className="absolute left-3.5 top-3.5 text-[#5D7E79] dark:text-[#86B0AA]"
                                size={18}
                            />

                            <input
                                type="password"
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                placeholder="Masukkan password"
                                autoComplete="current-password"
                                className="w-full rounded-xl border border-[#0F9D8A]/25 bg-[#F4FBF9] py-3 pl-11 pr-4 text-sm text-[#0F2A27] outline-none transition focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#2A534F] dark:bg-[#0D1E1C] dark:text-white"
                            />
                        </div>

                        {errors.password && (
                            <p className="mt-2 text-xs text-rose-500">
                                {errors.password}
                            </p>
                        )}
                    </div>

                    <label
                        className="cashku-auth-field flex cursor-pointer items-center gap-2.5 text-sm text-[#4C6B67] dark:text-[#9BC2BC]"
                        style={{ animationDelay: '0.4s' }}
                    >
                        <input
                            type="checkbox"
                            checked={data.remember}
                            onChange={(e) => setData('remember', e.target.checked)}
                            className="h-4 w-4 rounded accent-[#0F9D8A]"
                        />
                        Ingat saya
                    </label>

                    <button
                        type="submit"
                        disabled={processing}
                        className="cashku-auth-button cashku-auth-field flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
                        style={{ animationDelay: '0.5s' }}
                    >
                        {processing ? 'Memproses...' : 'Masuk'}
                        <ArrowRight size={18} />
                    </button>
                </form>

                <p
                    className="cashku-auth-field mt-7 text-center text-sm text-[#4C6B67] dark:text-[#9BC2BC]"
                    style={{ animationDelay: '0.6s' }}
                >
                    Belum punya akun?{' '}
                    <Link
                        href="/register"
                        className="font-semibold text-[#087F70] transition-colors hover:underline dark:text-[#56D2BC]"
                    >
                        Daftar sekarang
                    </Link>
                </p>

                <p className="mt-6 text-center text-xs text-[#73948F] dark:text-[#668E88]">
                    © 2026 CASHKU. Personal Finance Management.
                </p>
            </div>
        </AuthLayout>
    );
}
