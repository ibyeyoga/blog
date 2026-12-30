import { Head, Link, useForm } from '@inertiajs/react';
import MarkdownEditor from '@/react/Components/MarkdownEditor';
import styles from './Edit.module.css';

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

            <div className={`${styles.postEditPage} py-3`}>
                <div className="d-flex align-items-center justify-content-between mb-3">
                    <div>
                        <h4 className="mb-1 fw-semibold">{isEdit ? '编辑帖子' : '新建帖子'}</h4>
                        <div className="text-secondary small"></div>
                    </div>
                    <Link href={backUrl} className="btn btn-sm btn-light border">
                        ← 返回列表
                    </Link>
                </div>

                <div className={`card ${styles.postEditCard}`}>
                    <div className="card-body">
                        <form id="post-edit-form" onSubmit={submit} noValidate>
                            <div className="mb-4">
                                <label htmlFor="title" className={`form-label ${styles.postEditLabel}`}>标题</label>
                                <input
                                    id="title"
                                    type="text"
                                    className={`form-control ${styles.postEditInput} ${form.errors.title ? 'is-invalid' : ''}`}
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
                                <div className={styles.postEditEditor}>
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

                    <div className={`card-footer ${styles.postEditFooter} d-flex justify-content-end gap-2`}>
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
