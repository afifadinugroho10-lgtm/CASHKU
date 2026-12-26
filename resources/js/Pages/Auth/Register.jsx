
import { Link, useForm } from '@inertiajs/react';
import { User, Mail, Lock, ArrowRight } from 'lucide-react';
import AuthLayout from '../../Layouts/AuthLayout';

const fields = [
    { label: 'Nama Lengkap', key: 'name', type: 'text', icon: User, autoComplete: 'name' },
    { label: 'Email', key: 'email', type: 'email', icon: Mail, autoComplete: 'email' },
    { label: 'Password', key: 'password', type: 'password', icon: Lock, autoComplete: 'new-password' },
    {
        label: 'Konfirmasi Password',
        key: 'password_confirmation',
        type: 'password',
        icon: Lock,
        autoComplete: 'new-password',
    },
];

export default function Register() {
    const { data, setData, post, processing, errors } = useForm({
        name: '',
        email: '',
        password: '',
        password_confirmation: '',
    });

    const submit = (e) => {
        e.preventDefault();
        post('/register');
    };

    return (
        <AuthLayout
            title="Register - CASHKU"
            heading="Mulai kelola keuanganmu."
            subtitle="Buat akun CASHKU untuk mencatat transaksi, mengatur dompet, dan mengunduh laporan."
            activeTab="register"
        >
            <style>{`
                @keyframes cashkuRegisterEnter {
                    from {
                        opacity: 0;
                        transform: translateY(25px);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0);
                    }
                }

                .cashku-register-enter {
                    animation: cashkuRegisterEnter 0.8s cubic-bezier(.22,1,.36,1) both;
                }

                .cashku-register-field {
                    animation: cashkuRegisterEnter 0.65s ease both;
                }

                .cashku-register-button {
                    transition: transform 0.25s ease, box-shadow 0.25s ease, background 0.25s ease;
                }

                .cashku-register-button:hover:not(:disabled) {
                    transform: translateY(-3px);
                    box-shadow: 0 10px 25px rgba(15,157,138,0.25);
                }

                .cashku-register-button:active:not(:disabled) {
                    transform: scale(0.98);
                }

                @media (prefers-reduced-motion: reduce) {
                    .cashku-register-enter,
                    .cashku-register-field {
                        animation: none;
                    }
                }
            `}</style>

            <div className="cashku-register-enter">
                <h2 className="text-2xl font-bold text-[#0F2A27] dark:text-white">
                    Buat Akun
                </h2>

                <p className="mt-1.5 text-sm text-[#4C6B67] dark:text-[#9BC2BC]">
                    Daftar untuk mulai menggunakan CASHKU.
                </p>

                <form onSubmit={submit} className="mt-6 space-y-4">
                    {fields.map(({ label, key, type, icon: Icon, autoComplete }, index) => (
                        <div
                            key={key}
                            className="cashku-register-field"
                            style={{ animationDelay: `${0.15 + index * 0.12}s` }}
                        >
                            <label className="text-sm font-medium text-[#0F2A27] dark:text-[#D8EFEA]">
                                {label}
                            </label>

                            <div className="relative mt-2">
                                <Icon
                                    className="absolute left-3.5 top-3.5 text-[#5D7E79] dark:text-[#86B0AA]"
                                    size={18}
                                />

                                <input
                                    type={type}
                                    value={data[key]}
                                    onChange={(e) => setData(key, e.target.value)}
                                    placeholder={label}
                                    autoComplete={autoComplete}
                                    className="w-full rounded-xl border border-[#0F9D8A]/25 bg-[#F4FBF9] py-3 pl-11 pr-4 text-sm text-[#0F2A27] outline-none transition focus:border-[#0F9D8A] focus:ring-2 focus:ring-[#0F9D8A]/20 dark:border-[#2A534F] dark:bg-[#0D1E1C] dark:text-white"
                                />
                            </div>

                            {errors[key] && (
                                <p className="mt-2 text-xs text-rose-500">
                                    {errors[key]}
                                </p>
                            )}
                        </div>
                    ))}

                    <button
                        type="submit"
                        disabled={processing}
                        className="cashku-register-button cashku-register-field mt-2 flex w-full items-center justify-center gap-2 rounded-xl bg-[#0F9D8A] py-3 text-sm font-semibold text-white shadow-sm disabled:opacity-50"
                        style={{ animationDelay: '0.65s' }}
                    >
                        {processing ? 'Memproses...' : 'Buat Akun'}
                        <ArrowRight size={18} />
                    </button>
                </form>

                <p
                    className="cashku-register-field mt-7 text-center text-sm text-[#4C6B67] dark:text-[#9BC2BC]"
                    style={{ animationDelay: '0.75s' }}
                >
                    Sudah punya akun?{' '}
                    <Link
                        href="/login"
                        className="font-semibold text-[#087F70] transition-colors hover:underline dark:text-[#56D2BC]"
                    >
                        Login
                    </Link>
                </p>
            </div>
        </AuthLayout>
    );
}
