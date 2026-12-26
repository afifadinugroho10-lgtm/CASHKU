import { useEffect, useState } from 'react';
import { Head, Link } from '@inertiajs/react';
import CashkuLogo from '../Components/CashkuLogo';

export default function AuthLayout({
    children,
    title = 'Masuk',
    heading = 'Selamat datang kembali',
    subtitle = 'Kelola arus kas, dompet, dan laporan keuanganmu di CASHKU.',
    activeTab = 'login',
}) {
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        const frame = requestAnimationFrame(() => setMounted(true));
        return () => cancelAnimationFrame(frame);
    }, []);

    return (
        <div className="relative min-h-screen overflow-hidden bg-[#F4FBF9] text-[#0F2A27] dark:bg-[#0B1918] dark:text-[#E8F6F3]">
            <Head title={title} />

            <div className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#0F9D8A]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-28 -right-24 h-96 w-96 rounded-full bg-[#087F70]/15 blur-3xl" />

            <style>{`
                @keyframes authFadeUp {
                    from {
                        opacity: 0;
                        transform: translateY(24px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                @keyframes auroraShift {
                    0% {
                        transform: translate(-12%, -10%) rotate(0deg) scale(1);
                    }
                    50% {
                        transform: translate(14%, 12%) rotate(8deg) scale(1.14);
                    }
                    100% {
                        transform: translate(-12%, -10%) rotate(0deg) scale(1);
                    }
                }

                @keyframes raySweep {
                    0% {
                        transform: translateX(-140%) skewX(-22deg);
                        opacity: 0;
                    }
                    30%, 70% {
                        opacity: 0.28;
                    }
                    100% {
                        transform: translateX(260%) skewX(-22deg);
                        opacity: 0;
                    }
                }

                @keyframes textShine {
                    0% { background-position: -200% center; }
                    100% { background-position: 200% center; }
                }

                @keyframes livePulse {
                    0%, 100% {
                        transform: scale(1);
                        opacity: 1;
                    }
                    50% {
                        transform: scale(1.65);
                        opacity: 0.35;
                    }
                }

                @keyframes floatOne {
                    0%, 100% {
                        transform: translateY(0) translateX(0);
                    }
                    50% {
                        transform: translateY(-22px) translateX(10px);
                    }
                }

                @keyframes floatTwo {
                    0%, 100% {
                        transform: translateY(0) translateX(0);
                    }
                    50% {
                        transform: translateY(18px) translateX(-12px);
                    }
                }

                @keyframes logoGlow {
                    0%, 100% {
                        box-shadow: 0 8px 24px rgba(0,0,0,0.2);
                    }
                    50% {
                        box-shadow: 0 12px 35px rgba(86,210,188,0.3);
                    }
                }

                .auth-enter {
                    animation: authFadeUp 0.65s cubic-bezier(0.22, 1, 0.36, 1) both;
                }

                .auth-aurora {
                    animation: auroraShift 9s ease-in-out infinite;
                }

                .auth-ray {
                    animation: raySweep 5.5s cubic-bezier(0.4, 0, 0.2, 1) infinite;
                }

                .auth-shine-text {
                    background: linear-gradient(
                        90deg,
                        #ffffff 0%,
                        #ffffff 35%,
                        #9cead9 50%,
                        #ffffff 65%,
                        #ffffff 100%
                    );
                    background-size: 220% auto;
                    -webkit-background-clip: text;
                    background-clip: text;
                    color: transparent;
                    animation: textShine 5s linear infinite;
                }

                .auth-live-dot {
                    animation: livePulse 2s ease-in-out infinite;
                }

                .auth-float-one {
                    animation: floatOne 7s ease-in-out infinite;
                }

                .auth-float-two {
                    animation: floatTwo 9s ease-in-out infinite;
                }

                .auth-logo-badge {
                    animation: logoGlow 4s ease-in-out infinite;
                    transition: transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
                }

                .auth-logo-badge:hover {
                    transform: translateY(-5px) scale(1.04);
                }

                .auth-stagger-one {
                    animation: authFadeUp 0.8s ease both;
                    animation-delay: 0.15s;
                }

                .auth-stagger-two {
                    animation: authFadeUp 0.8s ease both;
                    animation-delay: 0.35s;
                }

                .auth-stagger-three {
                    animation: authFadeUp 0.8s ease both;
                    animation-delay: 0.55s;
                }

                .auth-feature {
                    transition: transform 0.3s ease, background 0.3s ease;
                }

                .auth-feature:hover {
                    transform: translateY(-4px);
                    background: rgba(255,255,255,0.2);
                }

                /* ===== ANIMASI LOGIN ===== */
                @keyframes loginItemIn {
                    from { opacity: 0; transform: translateX(28px); filter: blur(4px); }
                    to { opacity: 1; transform: translateX(0); filter: blur(0); }
                }

                @keyframes loginSpin {
                    to { transform: rotate(360deg); }
                }

                .auth-login form > * {
                    animation: loginItemIn 0.55s cubic-bezier(0.22, 1, 0.36, 1) backwards;
                }

                .auth-login form > *:nth-child(1) { animation-delay: 0.10s; }
                .auth-login form > *:nth-child(2) { animation-delay: 0.18s; }
                .auth-login form > *:nth-child(3) { animation-delay: 0.26s; }
                .auth-login form > *:nth-child(4) { animation-delay: 0.34s; }
                .auth-login form > *:nth-child(n+5) { animation-delay: 0.42s; }

                .auth-login input:not([type="checkbox"]) {
                    transition: transform 0.25s ease, box-shadow 0.25s ease, border-color 0.25s ease;
                }

                .auth-login input:not([type="checkbox"]):focus {
                    transform: translateY(-2px);
                    box-shadow: 0 8px 20px rgba(15,157,138,0.18);
                }

                .auth-login button[type="submit"] {
                    transition: transform 0.25s ease, box-shadow 0.25s ease;
                }

                .auth-login button[type="submit"]:hover:not(:disabled) {
                    transform: translateY(-2px);
                    box-shadow: 0 12px 24px rgba(8,127,112,0.3);
                }

                .auth-login button[type="submit"]:active:not(:disabled) {
                    transform: scale(0.97);
                }

                .auth-login button[type="submit"]:disabled::after {
                    content: "";
                    display: inline-block;
                    width: 14px;
                    height: 14px;
                    margin-left: 8px;
                    vertical-align: middle;
                    border: 2px solid currentColor;
                    border-right-color: transparent;
                    border-radius: 50%;
                    animation: loginSpin 0.7s linear infinite;
                }

                @media (prefers-reduced-motion: reduce) {
                    .auth-enter,
                    .auth-aurora,
                    .auth-ray,
                    .auth-shine-text,
                    .auth-live-dot,
                    .auth-float-one,
                    .auth-float-two,
                    .auth-logo-badge,
                    .auth-stagger-one,
                    .auth-stagger-two,
                    .auth-stagger-three,
                    .auth-login form > *,
                    .auth-login button[type="submit"]::after {
                        animation: none;
                    }

                    .auth-shine-text {
                        color: #ffffff;
                        background: none;
                    }
                }
            `}</style>

            <div className="relative mx-auto flex min-h-screen max-w-5xl items-center justify-center px-4 py-10 sm:px-6">
                <div className="grid w-full overflow-hidden rounded-3xl border border-[#0F9D8A]/20 bg-white/95 shadow-2xl shadow-[#087F70]/10 backdrop-blur-xl dark:border-[#254B48] dark:bg-[#112321]/95 lg:grid-cols-12">

                    {/* PANEL KIRI */}
                    <div className="relative flex flex-col justify-between overflow-hidden bg-[#064A42] p-8 text-white lg:col-span-5 lg:p-10">

                        <div
                            className="auth-aurora pointer-events-none absolute -inset-12 opacity-90"
                            style={{
                                background:
                                    'radial-gradient(circle at 20% 25%, #18B8A2 0%, transparent 52%), radial-gradient(circle at 80% 75%, #087F70 0%, transparent 58%), radial-gradient(circle at 60% 15%, #56D2BC 0%, transparent 40%)',
                            }}
                        />

                        <div className="auth-ray pointer-events-none absolute inset-y-0 z-[1] w-24 bg-gradient-to-r from-transparent via-white/35 to-transparent blur-md" />

                        {/* ORNAMEN BERGERAK */}
                        <div className="pointer-events-none absolute inset-0 overflow-hidden">
                            <div className="auth-float-one absolute right-10 top-28 h-24 w-24 rounded-full border border-white/20 bg-white/5 backdrop-blur-sm" />

                            <div className="auth-float-two absolute bottom-32 right-16 h-16 w-16 rounded-2xl border border-white/20 bg-white/5 backdrop-blur-sm" />

                            <div className="auth-float-one absolute bottom-20 left-8 h-8 w-8 rounded-full bg-[#56D2BC]/20 blur-sm" />

                            <div className="absolute right-10 top-1/2 h-2 w-2 rounded-full bg-[#9CEAD9] shadow-[0_0_18px_#9CEAD9]" />
                        </div>

                        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#064A42]/30 via-transparent to-[#042E29]/75" />

                        {/* LOGO DAN HEADING */}
                        <div className="relative z-10">
                            <div className="auth-stagger-one auth-logo-badge inline-flex rounded-2xl bg-[#F4FBF9] px-3.5 py-2">
                                <CashkuLogo animated size={38} />
                            </div>

                            <h1 className="auth-shine-text auth-stagger-two mt-10 text-3xl font-extrabold leading-[1.12] tracking-tight sm:text-[34px]">
                                {heading}
                            </h1>

                            <p className="auth-stagger-three mt-4 text-sm leading-relaxed text-white/85">
                                {subtitle}
                            </p>
                        </div>

                        {/* FOOTER */}
                        <div className="relative z-10 mt-12 border-t border-white/15 pt-5">
                            <div className="flex items-center gap-2.5 text-xs font-medium text-emerald-100">
                                <span className="relative flex h-2.5 w-2.5 items-center justify-center">
                                    <span className="auth-live-dot absolute inline-flex h-full w-full rounded-full bg-[#69D8C4]" />
                                    <span className="relative inline-flex h-2 w-2 rounded-full bg-white" />
                                </span>

                                <span>
                                    Siap bangun kebiasaan finansial yang lebih kuat
                                </span>
                            </div>

                            <div className="mt-4 flex flex-wrap gap-2 text-[11px] text-white/80">
                                <span className="auth-feature rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm">
                                    Dompet Terpantau
                                </span>

                                <span className="auth-feature rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm">
                                    Target Tercapai
                                </span>

                                <span className="auth-feature rounded-full border border-white/20 bg-white/10 px-3 py-1 backdrop-blur-sm">
                                    PDF &amp; Excel
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* PANEL KANAN */}
                    <div className="flex flex-col justify-center p-6 sm:p-10 lg:col-span-7">

                        <div className="mb-7 grid grid-cols-2 rounded-2xl bg-[#EBF7F5] p-1 dark:bg-[#18312E]">
                            <Link
                                href="/login"
                                className={`rounded-xl py-2.5 text-center text-sm font-semibold transition duration-300 ${
                                    activeTab === 'login'
                                        ? 'bg-white text-[#087F70] shadow-sm dark:bg-[#0F9D8A] dark:text-white'
                                        : 'text-[#4C6B67] hover:text-[#0F9D8A] dark:text-[#9BC2BC]'
                                }`}
                            >
                                Masuk
                            </Link>

                            <Link
                                href="/register"
                                className={`rounded-xl py-2.5 text-center text-sm font-semibold transition duration-300 ${
                                    activeTab === 'register'
                                        ? 'bg-white text-[#087F70] shadow-sm dark:bg-[#0F9D8A] dark:text-white'
                                        : 'text-[#4C6B67] hover:text-[#0F9D8A] dark:text-[#9BC2BC]'
                                }`}
                            >
                                Daftar
                            </Link>
                        </div>

                        <div
                            key={activeTab}
                            className={`${mounted ? 'auth-enter' : 'opacity-0'} ${
                                activeTab === 'login' ? 'auth-login' : ''
                            }`}
                        >
                            {children}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
