import { Head, Link } from '@inertiajs/react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { remarkAlert } from 'remark-github-blockquote-alert';
import hljs from 'highlight.js/lib/common';
import 'github-markdown-css';
import 'remark-github-blockquote-alert/alert.css';
import 'highlight.js/styles/atom-one-dark.css';
import { rehypeMilkdownEmptyLines } from '@/react/Utils/markdown';
import styles from './Show.module.css';

function getText(node) {
    if (typeof node === 'string' || typeof node === 'number') return String(node);
    if (Array.isArray(node)) return node.map(getText).join('');
    return node?.props?.children ? getText(node.props.children) : '';
}

function escapeHtml(text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// 同步高亮 + 行号槽，风格对齐 Crepe 编辑器的 CodeMirror oneDark
function CodeBlock({ children }) {
    const codeElement = Array.isArray(children) ? children[0] : children;
    const lang = /language-([\w-]+)/.exec(codeElement?.props?.className ?? '')?.[1]?.toLowerCase() ?? '';
    const code = getText(children).replace(/\n$/, '');
    const html = lang && hljs.getLanguage(lang)
        ? hljs.highlight(code, { language: lang, ignoreIllegals: true }).value
        : escapeHtml(code);
    const lineNumbers = Array.from({ length: code.split('\n').length }, (_, i) => i + 1).join('\n');

    return (
        <div className={styles.codeBlock}>
            <pre>
                <code className={styles.codeBlockGutter} aria-hidden="true">{lineNumbers}</code>
                <code
                    className={`hljs${lang ? ` language-${lang}` : ''}`}
                    dangerouslySetInnerHTML={{ __html: html }}
                />
            </pre>
        </div>
    );
}

export default function PostShow({ post, isPreview = false }) {
    return (
        <>
            <Head title={post?.title ?? '文章详情'} />

            <div className={`${styles.postShowPage} py-3`}>
                {isPreview && (
                    <div className="mb-3">
                        <Link href="/post/list" className="btn btn-sm btn-light border">
                            ← 返回列表
                        </Link>
                    </div>
                )}

                <article className={styles.postShowCard}>
                    {post ? (
                        <>
                            <h1 className={styles.postShowTitle}>{post.title}</h1>
                            <div className={styles.postShowMeta}>
                                {post.owner_name && <span className="me-3">作者：{post.owner_name}</span>}
                                {post.created_at && (
                                    <span>{new Date(post.created_at).toLocaleDateString('zh-CN')}</span>
                                )}
                            </div>
                            <div className="markdown-body">
                                <ReactMarkdown
                                    remarkPlugins={[remarkGfm, remarkAlert]}
                                    rehypePlugins={[rehypeMilkdownEmptyLines]}
                                    components={{ pre: CodeBlock }}
                                >
                                    {post.content}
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
