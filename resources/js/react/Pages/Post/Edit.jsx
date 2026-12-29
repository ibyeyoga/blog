import React from 'react';
import { Head, Link, useForm } from '@inertiajs/react';
import MarkdownEditor from '@/react/Components/MarkdownEditor';

const editStyles = `
    .post-edit-page { max-width: 1080px; margin: 0 auto; }
    .post-edit-card {
        border: 0;
        border-radius: 14px;
        box-shadow: 0 8px 30px rgba(15, 23, 42, 0.08);
    }
    .post-edit-card .card-body { padding: 1.75rem; }
    .post-edit-label { font-weight: 600; color: #334155; margin-bottom: .5rem; }
    .post-edit-input {
        border-radius: 10px;
        border-color: #dbe2ea;
        padding: .65rem .9rem;
        box-shadow: none;
        transition: border-color .15s ease, box-shadow .15s ease;
    }
    .post-edit-input:focus {
        border-color: #86b7fe;
        box-shadow: 0 0 0 .2rem rgba(13, 110, 253, .12);
    }
    .post-edit-editor {
        position: relative;
        z-index: 1;
        border: 1px solid #dbe2ea;
        border-radius: 10px;
        overflow: visible;
        background: #fff;
    }
    .post-edit-editor .milkdown,
    .post-edit-editor .milkdown .editor { min-height: 420px; }
    .post-edit-editor .milkdown { border-radius: 10px; }
    .post-edit-editor .milkdown .editor { padding: 1rem 1.25rem; }
    .post-edit-footer {
        border-top: 1px solid #eef1f5;
        padding: 1rem 1.75rem;
        background: #fafbfc;
        border-bottom-left-radius: 14px;
        border-bottom-right-radius: 14px;
    }
    @media (max-width: 767.98px) {
        .post-edit-card .card-body { padding: 1.25rem; }
        .post-edit-footer { padding: 1rem 1.25rem; }
    }
    @media (prefers-color-scheme: dark) {
        body { background-color: #0d1117; color: #e6edf3; }
        .post-edit-card { background: #161b22; box-shadow: 0 8px 30px rgba(0, 0, 0, .45); }
        .post-edit-label { color: #c9d1d9; }
        .post-edit-input { background-color: #0d1117; border-color: #30363d; color: #e6edf3; }
        .post-edit-input::placeholder { color: #6e7681; }
        .post-edit-input:focus { border-color: #58a6ff; box-shadow: 0 0 0 .2rem rgba(88, 166, 255, .15); }
        .post-edit-editor { background: #0d1117; border-color: #30363d; }
        .post-edit-footer { background: #161b22; border-top-color: #30363d; }
        .post-edit-page .btn-light,
        .post-edit-page .btn-outline-secondary { background-color: #21262d; border-color: #30363d; color: #e6edf3; }
        .post-edit-page .text-secondary { color: #8b949e !important; }
    }
`;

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
            <style>{editStyles}</style>

            <div className="post-edit-page py-3">
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                        <h4 className="mb-1 fw-semibold">{isEdit ? '编辑帖子' : '新建帖子'}</h4>
                        <div className="text-secondary small"></div>
                    </div>
                    <Link href={backUrl} className="btn btn-sm btn-light border">
                        ← 返回列表
                    </Link>
                </div>

                <div className="card post-edit-card">
                    <div className="card-body">
                        <form id="post-edit-form" onSubmit={submit} noValidate>
                            <div className="mb-4">
                                <label htmlFor="title" className="form-label post-edit-label">标题</label>
                                <input
                                    id="title"
                                    type="text"
                                    className={`form-control post-edit-input ${form.errors.title ? 'is-invalid' : ''}`}
                                    name="title"
                                    placeholder="请输入帖子标题"
                                    value={form.data.title}
                                    onChange={(e) => form.setData('title', e.target.value)}
                                    autoFocus
                                />
                                {form.errors.title && (
                                    <div className="invalid-feedback d-block">{form.errors.title}</div>
                                )}
                            </div>

                            <div>
                                <div className="post-edit-editor">
                                    <MarkdownEditor
                                        key={id ?? 'new'}
                                        value={form.data.content}
                                        onChange={(md) => form.setData('content', md)}
                                    />
                                </div>
                                {form.errors.content && (
                                    <div className="invalid-feedback d-block">{form.errors.content}</div>
                                )}
                            </div>
                        </form>
                    </div>

                    <div className="card-footer post-edit-footer d-flex justify-content-end gap-2">
                        <Link href={backUrl} className="btn btn-outline-secondary px-4">取消</Link>
                        <button
                            type="submit"
                            form="post-edit-form"
                            className="btn btn-primary px-4"
                            disabled={form.processing}
                        >
                            {form.processing ? '提交中...' : (isEdit ? '保存修改' : '发布帖子')}
                        </button>
                    </div>
                </div>
            </div>
        </>
    );
}
