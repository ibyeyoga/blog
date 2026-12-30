import React from 'react';
import { Head, useForm } from '@inertiajs/react';

export default function Login() {
    const form = useForm({ email: '', password: '', remember: false });

    const submit = (e) => {
        e.preventDefault();
        form.post('/login', {
            onFinish: () => form.reset('password'),
        });
    };

    return (
        <>
            <Head title="登录" />

            <div className="row justify-content-center py-4">
                <div className="col-12 col-md-7 col-lg-5">
                    <div className="card shadow-sm">
                        <div className="card-header fw-semibold">登录</div>
                        <div className="card-body">
                            <form onSubmit={submit} noValidate>
                                <div className="mb-3">
                                    <label htmlFor="email" className="form-label">邮箱</label>
                                    <input
                                        id="email"
                                        type="email"
                                        autoComplete="username"
                                        autoFocus
                                        className={`form-control ${form.errors.email ? 'is-invalid' : ''}`}
                                        value={form.data.email}
                                        onChange={(e) => form.setData('email', e.target.value)}
                                    />
                                    {form.errors.email && (
                                        <div className="invalid-feedback d-block">{form.errors.email}</div>
                                    )}
                                </div>

                                <div className="mb-3">
                                    <label htmlFor="password" className="form-label">密码</label>
                                    <input
                                        id="password"
                                        type="password"
                                        autoComplete="current-password"
                                        className={`form-control ${form.errors.password ? 'is-invalid' : ''}`}
                                        value={form.data.password}
                                        onChange={(e) => form.setData('password', e.target.value)}
                                    />
                                    {form.errors.password && (
                                        <div className="invalid-feedback d-block">{form.errors.password}</div>
                                    )}
                                </div>

                                <div className="form-check mb-3">
                                    <input
                                        id="remember"
                                        type="checkbox"
                                        className="form-check-input"
                                        checked={form.data.remember}
                                        onChange={(e) => form.setData('remember', e.target.checked)}
                                    />
                                    <label htmlFor="remember" className="form-check-label">记住我</label>
                                </div>

                                <div className="d-flex align-items-center gap-2">
                                    <button
                                        type="submit"
                                        className="btn btn-primary px-4"
                                        disabled={form.processing}
                                    >
                                        {form.processing ? '登录中...' : '登录'}
                                    </button>
                                    {/* 忘记密码仍是 Blade 页面，必须整页跳转，不能用 Inertia Link */}
                                    {/* <a href="/password/reset" className="btn btn-link">忘记密码？</a> */}
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}
