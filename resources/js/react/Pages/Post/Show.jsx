import React from 'react';
import { Head, Link } from '@inertiajs/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { remarkAlert } from 'remark-github-blockquote-alert';
import 'github-markdown-css';
import 'remark-github-blockquote-alert/alert.css';

const showStyles = `
    .post-show-page { max-width: 1080px; margin: 0 auto; }
    .post-show-card {
        border: 0;
        border-radius: 14px;
        box-shadow: 0 8px 30px rgba(15, 23, 42, 0.08);
        background: #fff;
        padding: 2.25rem 2.75rem;
    }
    .post-show-title { font-weight: 700; line-height: 1.35; margin-bottom: .75rem; }
    .post-show-meta { color: #64748b; font-size: .875rem; margin-bottom: 1.75rem; }
    .post-show-page .markdown-body { font-size: 1rem; line-height: 1.8; }
    .post-show-page .markdown-body pre { border-radius: 8px; }
    @media (max-width: 767.98px) { .post-show-card { padding: 1.5rem 1.25rem; } }
    @media (prefers-color-scheme: dark) {
        body { background-color: #0d1117; color: #e6edf3; }
        .post-show-card { background: #0d1117; box-shadow: 0 8px 30px rgba(0, 0, 0, .45); }
        .post-show-title { color: #e6edf3; }
        .post-show-meta { color: #8b949e; }
        .post-show-page .btn-light { background-color: #21262d; border-color: #30363d; color: #e6edf3; }
    }
`;

// 兼容历史数据里可能存下的字面 <br />，统一转成 markdown 换行
function normalizeContent(content) {
    return (content ?? '').replace(/<br\s*\/?>/gi, '\n\n');
}

export default function PostShow({ post, isPreview = false }) {
    return (
        <>
            <Head title={post?.title ?? '文章详情'} />
            <style>{showStyles}</style>

            <div className="post-show-page py-3">
                {isPreview && (
                    <div className="mb-3">
                        <Link href="/post/list" className="btn btn-sm btn-light border">
                            ← 返回列表
                        </Link>
                    </div>
                )}

                <article className="post-show-card">
                    {post ? (
                        <>
                            <h1 className="post-show-title">{post.title}</h1>
                            <div className="post-show-meta">
                                {post.owner_name && <span className="me-3">作者：{post.owner_name}</span>}
                                {post.created_at && (
                                    <span>{new Date(post.created_at).toLocaleDateString('zh-CN')}</span>
                                )}
                            </div>
                            <div className="markdown-body">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm, remarkAlert]}
                                >
                                    {normalizeContent(post.content)}
                                </ReactMarkdown>
                            </div>
                        </>
                    ) : (
                        <div className="text-center text-secondary py-5">文章不存在或已被删除</div>
                    )}
                </article>
            </div>
        </>
    );
}
