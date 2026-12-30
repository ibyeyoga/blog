import React, { useState } from 'react';
import { Link } from '@inertiajs/react';

// icon 是 emoji/文本，iconClass 可选，用于字体图标类名（如 "bi bi-sun"）
function renderIcon(item) {
    if (!item.icon && !item.iconClass) return null;
    return (
        <span className={`me-2 ${item.iconClass ?? ''}`} aria-hidden="true">
            {item.icon ?? ''}
        </span>
    );
}

export default function MenuButton({ title = 'Menu', children, items = [] }) {
    const [menuOpen, setMenuOpen] = useState(false);
    const close = () => setMenuOpen(false);
    // items 可以是数组，也可以是返回数组的工厂函数
    const resolved = typeof items === 'function' ? items() : items;
    const menuItems = Array.isArray(resolved) ? resolved : [];

    return (
        <div className="dropdown">
            <button
                type="button"
                className="navbar-text dropdown-toggle border-0 bg-transparent"
                style={{ cursor: 'pointer' }}
                aria-expanded={menuOpen}
                aria-haspopup="true"
                onClick={() => setMenuOpen((open) => !open)}
            >
                {children ?? title}
            </button>
            <div className={`dropdown-menu dropdown-menu-end ${menuOpen ? 'show' : ''}`}>
                {menuItems.map((item, index) => {
                    const key = item.key ?? item.href ?? item.label ?? index;
                    if (typeof item.render === 'function') {
                        return <React.Fragment key={key}>{item.render()}</React.Fragment>;
                    }
                    if (item.href) {
                        return (
                            <Link key={key} href={item.href} className="dropdown-item" onClick={close}>
                                {renderIcon(item)}{item.label ?? ''}
                            </Link>
                        );
                    }
                    if (item.onClick) {
                        return (
                            <button key={key} type="button" className="dropdown-item" onClick={() => { item.onClick(); close(); }}>
                                {renderIcon(item)}{item.label ?? ''}
                            </button>
                        );
                    }
                    return (
                        <button key={key} type="button" className="dropdown-item" onClick={close}>
                            {renderIcon(item)}{item.label ?? ''}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}