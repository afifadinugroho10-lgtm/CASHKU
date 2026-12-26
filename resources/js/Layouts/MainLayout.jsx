import { useEffect, useState } from 'react';
import { Head } from '@inertiajs/react';
import Sidebar from '../Components/Sidebar';
import { Navbar } from '../Components/Navbar';

export default function MainLayout({ children, title = 'Dashboard' }) {
    const [mobileOpen, setMobileOpen] = useState(false);
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('cashku-theme') || 'light';
        }

        return 'light';
    });

    useEffect(() => {
        document.documentElement.dataset.theme = theme;
        localStorage.setItem('cashku-theme', theme);
    }, [theme]);

    return (
        <div className="min-h-screen bg-[var(--app-bg)] text-[var(--app-text)] transition-colors duration-300">
            <Head title={title} />

            <Sidebar
                mobileOpen={mobileOpen}
                setMobileOpen={setMobileOpen}
                theme={theme}
            />

            <div className="min-h-screen lg:pl-72">
                <Navbar
                    theme={theme}
                    setTheme={setTheme}
                    setMobileOpen={setMobileOpen}
                />

                <main className="min-h-[calc(100vh-80px)] bg-[var(--app-bg)] p-5 text-[var(--app-text)] transition-colors duration-300 md:p-8">
                    {children}
                </main>
            </div>
        </div>
    );
}