import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';

export default function PostEdit({ id, title, content, submitUrl, backUrl, isEdit }) {
    const form = useForm({
        id: id ?? '',
        title: title ?? '',
        content: content ?? '',
    });

    const submit = (e) => {
        e.preventDefault();
        form.post(submitUrl);
    };

    return (
        <>
            <Head title={isEdit ? '编辑帖子' : '新建帖子'} />
            <div className="card">
                <div className="card-header">{isEdit ? '编辑帖子' : '新建帖子'}</div>
                <div className="card-body">
                    <form onSubmit={submit} noValidate>
                        <div className="row mb-3">
                            <label htmlFor="title" className="col-md-2 col-form-label text-md-end">标题</label>
                            <div className="col-md-8">
                                <input
                                    id="title"
                                    type="text"
                                    className={`form-control ${form.errors.title ? 'is-invalid' : ''}`}
                                    name="title"
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    autoFocus
                                />
                                {form.errors.title && (
                                    <div className="invalid-feedback">{form.errors.title}</div>
                                )}
                            </div>
                        </div>

                        <div className="row mb-3">
                            <label htmlFor="content" className="col-md-2 col-form-label text-md-end">内容</label>
                            <div className="col-md-8">
                                <textarea
                                    id="content"
                                    style={{ height: '400px' }}
                                    className={`form-control ${form.errors.content ? 'is-invalid' : ''}`}
                                    name="content"
                                    value={form.data.content}
                                    onChange={(e) => form.setData('content', e.target.value)}
                                />
                                {form.errors.content && (
                                    <div className="invalid-feedback">{form.errors.content}</div>
                                )}
                            </div>
                                </div>

                        <div className="row mb-0">
                            <div className="col-md-3 offset-md-4">
                                <button type="submit" className="btn btn-primary" disabled={form.processing}>
                                    {form.processing ? '提交中...' : '提交'}
                                </button>
                            </div>
                            <div className="col-md-3">
                                <Link href={backUrl} className="btn btn-secondary">返回</Link>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </>
    );
}