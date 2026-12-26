import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';

const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';

function PostEdit({ id, title: initialTitle, content: initialContent, submitUrl, backUrl, isEdit }) {
    const [title, setTitle] = useState(initialTitle);
    const [content, setContent] = useState(initialContent);

    return (
        <div className="card">
            <div className="card-header">{isEdit ? '编辑帖子' : '新建帖子'}</div>
            <div className="card-body">
                <form method="POST" action={submitUrl}>
                    <input type="hidden" name="_token" value={csrfToken} />
                    <input type="hidden" name="id" value={id ?? ''} />

                    <div className="row mb-3">
                        <label htmlFor="title" className="col-md-2 col-form-label text-md-end">标题</label>
                        <div className="col-md-8">
                            <input
                                id="title"
                                type="text"
                                className="form-control"
                                name="title"
                                value={title}
                                onChange={(e) => setTitle(e.target.value)}
                                required
                                autoFocus
                            />
                        </div>
                    </div>

                    <div className="row mb-3">
                        <label htmlFor="content" className="col-md-2 col-form-label text-md-end">内容</label>
                        <div className="col-md-8">
                            <textarea
                                id="content"
                                style={{ height: '400px' }}
                                className="form-control"
                                name="content"
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                required
                            />
                        </div>
                    </div>

                    <div className="row mb-0">
                        <div className="col-md-3 offset-md-4">
                            <button type="submit" className="btn btn-primary">提交</button>
                        </div>
                        <div className="col-md-3">
                            <a href={backUrl} className="btn btn-secondary">返回</a>
                        </div>
                    </div>
                </form>
            </div>
        </div>
    );
}

const el = document.getElementById('post-edit-root');
if (el) {
    const data = JSON.parse(document.getElementById('post-edit-data').textContent);
    createRoot(el).render(<PostEdit {...data} />);
}
