import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { createInertiaApp } from '@inertiajs/react';
import AppLayout from './react/Layouts/AppLayout';

const pages = import.meta.glob('./react/Pages/**/*.jsx');


createInertiaApp({
    resolve: (name) => pages[`./react/Pages/${name}.jsx`]?.(),
    layout: () => AppLayout,
    progress: {
        color: document.documentElement.getAttribute('data-bs-theme') === 'dark' ? '#a371f7' : '#0d6efd',
        showSpinner: true,
        delay: 200,
    },
    setup({ el, App, props }) {
        createRoot(el).render(React.createElement(App, props));
    },
});
