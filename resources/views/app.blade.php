<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>{{ config('app.name', '') }}</title>

    <!-- Theme (avoid flash before React mounts) -->
    <script>
        (function () {
            var mode = localStorage.getItem('blog-theme') || 'system';
            var dark = window.matchMedia('(prefers-color-scheme: dark)').matches;
            var theme = mode === 'system' ? (dark ? 'dark' : 'light') : mode;
            document.documentElement.setAttribute('data-bs-theme', theme);
            document.documentElement.setAttribute('data-theme', theme);
        })();
    </script>

    @vite(['resources/sass/app.scss', 'resources/js/app.js'])
    @inertiaHead
</head>
<body>
    @inertia
</body>
</html>
