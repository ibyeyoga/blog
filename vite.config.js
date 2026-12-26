import { defineConfig } from 'vite';
import laravel from 'laravel-vite-plugin';
import react from '@vitejs/plugin-react';

export default defineConfig({
    css: {
        preprocessorOptions: {
            scss: {
                quietDeps: true, // 忽略第三方依赖（bootstrap）里的警告
                silenceDeprecations: [
                    'color-functions',
                    'global-builtin',
                    'import',
                    'legacy-js-api',
                ],
            },
        },
    },
    plugins: [
        react(),
        laravel({
            input: [
                'resources/sass/app.scss',
                'resources/js/app.js',
            ],
            refresh: true,
        }),
    ],
});
