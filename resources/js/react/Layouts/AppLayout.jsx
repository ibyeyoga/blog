import React, { useState } from 'react';
import { Head, Link, usePage } from '@inertiajs/react';

const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';

export default function AppLayout({ children }) {
    const { auth, appName } = usePage().props;
    const [menuOpen, setMenuOpen] = useState(false);
    const isAdmin = Number(auth?.user?.role) === 1;

    return (
        <>
            <Head title={appName} />
            <nav className="navbar navbar-expand-md navbar-light bg-white shadow-sm">
                <div className="container">
                    <Link href="/post/list" className="navbar-brand">{appName}</Link>
                    <div className="ms-auto d-flex align-items-center gap-3">
                        {auth?.user ? (
                            <div
                                className="dropdown"
                                onMouseEnter={() => setMenuOpen(true)}
                                onMouseLeave={() => setMenuOpen(false)}
                            >
                                <button
                                    type="button"
                                    className="navbar-text dropdown-toggle border-0 bg-transparent"
                                    style={{ cursor: 'pointer' }}
                                    aria-expanded={menuOpen}
                                    aria-haspopup="true"
                                    onClick={() => setMenuOpen((open) => !open)}
                                >
                                    {auth.user.name}
                                </button>
                                <div className={`dropdown-menu dropdown-menu-end ${menuOpen ? 'show' : ''}`}>
                                    {isAdmin && (
                                        <Link
                                            href="/log/list"
                                            className="dropdown-item"
                                            onClick={() => setMenuOpen(false)}
                                        >
                                            日志列表
                                        </Link>
                                    )}
                                    <Link
                                        href="/post/list"
                                        className="dropdown-item"
                                        onClick={() => setMenuOpen(false)}
                                    >
                                        帖子列表
                                    </Link>
                                    <div className="dropdown-divider" />
                                    <form method="POST" action="/logout">
                                        <input type="hidden" name="_token" value={csrfToken} />
                                        <button type="submit" className="dropdown-item">Logout</button>
                                    </form>
                                </div>
                            </div>
                        ) : (
                            <form method="POST" action="/logout">
                                <input type="hidden" name="_token" value={csrfToken} />
                                <button type="submit" className="btn btn-sm btn-primary">
                                    Login
                                </button>
                            </form>
                        )}
                    </div>
                </div>
            </nav>
            <main className="py-4">
                <div className="container">
                    <div className="row">
                        <div className="col-md-12">{children}</div>
                    </div>
                </div>
            </main>
        </>
    );
}
