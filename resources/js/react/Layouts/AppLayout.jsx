import React, { useEffect, useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';
import MenuButton from '@/react/Components/MenuButton';

const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
const THEME_KEY = 'blog-theme';
const THEMES = {
    system: { icon: '🖥️', label: '跟随系统' },
    light: { icon: '☀️', label: '浅色' },
    dark: { icon: '🌙', label: '深色' },
};
const darkMedia = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(mode) {
    const effective = mode === 'system' ? (darkMedia.matches ? 'dark' : 'light') : mode;
    document.documentElement.setAttribute('data-bs-theme', effective);
    document.documentElement.setAttribute('data-theme', effective);
}

export default function AppLayout({ children }) {
    const page = usePage();
    const { auth, appName } = page.props;
    const { component } = page;
    const [themeMode, setThemeMode] = useState(() => localStorage.getItem(THEME_KEY) || 'system');
    const isAdmin = Number(auth?.user?.role) === 1;

    useEffect(() => {
        applyTheme(themeMode);
        localStorage.setItem(THEME_KEY, themeMode);
    }, [themeMode]);

    useEffect(() => {
        const onSystemChange = () => {
            if (themeMode === 'system') applyTheme('system');
        };
        darkMedia.addEventListener('change', onSystemChange);
        return () => darkMedia.removeEventListener('change', onSystemChange);
    }, [themeMode]);

    const currentTheme = THEMES[themeMode] ?? THEMES.system;
    const themeItems = Object.entries(THEMES).map(([mode, theme]) => ({
        ...theme,
        onClick: () => setThemeMode(mode),
    }));

    return (
        <>
            <Head title={appName} />
            <nav className="navbar navbar-expand-md bg-body shadow-sm">
                <div className="container">
                    <Link href="/" className="navbar-brand">{appName}</Link>
                    <div className="ms-auto d-flex align-items-center gap-3">
                        <MenuButton items={themeItems}>{currentTheme.icon}</MenuButton>

                        {auth?.user ? (
                            <MenuButton items={() => {
                                const items = [
                                    { label: '首页', href: '/' },
                                    { label: '帖子列表', href: '/post/list' }
                                ];
                                if (isAdmin) {
                                    items.push({ label: '日志列表', href: '/log/list' });
                                }
                                items.push({
                                    render: () => {
                                        return (
                                            <>
                                                <div className="dropdown-divider" />
                                                <form method="POST" action="/logout">
                                                    <input type="hidden" name="_token" value={csrfToken} />
                                                    <button type="submit" className="dropdown-item">注销</button>
                                                </form>
                                            </>
                                        );
                                    }
                                });
                                return items;
                            }}>{auth.user.name}</MenuButton>
                        ) : (
                            <Link href="/login">
                                Login
                            </Link>
                        )}
                    </div>
                </div>
            </nav>
            <main className="py-4">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">
                            <div key={component} className="page-transition">
                                {children}
                            </div>
                        </div>
                    </div>
                </div>
            </main>
        </>
    );
}
