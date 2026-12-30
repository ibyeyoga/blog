import { useState } from 'react';
import { Head, Link, router, usePage } from '@inertiajs/react';
import { excerpt } from '@/react/Utils/markdown';
import { QUOTES } from './quotes';
import styles from './Index.module.css';

function formatDate(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    return d.toLocaleDateString('zh-CN');
}

export default function Index({ posts = [], pagination = {}, startYear, version }) {
    const { auth, appName } = usePage().props;
    const isLoggedIn = Boolean(auth?.user);
    const isAdmin = Number(auth?.user?.role) === 1;
    const items = Array.isArray(posts) ? posts : [];
    const currentPage = pagination.current_page ?? 1;
    const lastPage = Math.max(pagination.last_page ?? 1, 1);
    const total = pagination.total ?? items.length;
    const pages = Array.from({ length: lastPage }, (_, i) => i + 1);
    const [quoteIndex, setQuoteIndex] = useState(() => Math.floor(Math.random() * QUOTES.length));
    const quote = QUOTES[quoteIndex];

    const goToPage = (page) => {
        if (page === currentPage || page < 1 || page > lastPage) return;
        router.get('/', page > 1 ? { page } : {}, {
            preserveState: true,
            preserveScroll: true,
            onSuccess: () => {
                document.getElementById('latest-posts')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
            },
        });
    };

    return (
        <>
            <Head title={appName} />
            <section className={`${styles.hero} mb-4`}>
                <div className="d-flex flex-wrap align-items-center justify-content-between gap-4">
                    <div className="flex-grow-1">
                        <blockquote className={`${styles.quoteText} mb-3`}>「{quote.text}」</blockquote>
                        <div className="d-flex justify-content-end align-items-center gap-3">
                            <span className={styles.quoteSource}>—— {quote.source}</span>
                            <button
                                type="button"
                                className={styles.quoteRefresh}
                                onClick={() => setQuoteIndex((i) => (i + 1) % QUOTES.length)}
                            >
                                换一条
                            </button>
                        </div>
                    </div>
                    <div className={`${styles.heroActions} d-flex flex-column gap-2`}>
                        <a href="#latest-posts" className="btn btn-primary btn-sm px-3">浏览最新文章</a>
                        {isLoggedIn ? (
                            <Link href="/post/edit" className="btn btn-outline-secondary btn-sm px-3">写篇文章</Link>
                        ) : (
                            <Link href="/login" className="btn btn-outline-secondary btn-sm px-3">登录后台</Link>
                        )}
                    </div>
                </div>
            </section>

            <div className="row g-4" id="latest-posts">
                <div className="col-lg-8">
                    <div className="d-flex align-items-center justify-content-between mb-3">
                        <h2 className={`${styles.sectionTitle} mb-0`}>最新文章</h2>
                        <span className="text-secondary small">
                            共 {total} 篇{lastPage > 1 ? ` · 第 ${currentPage} / ${lastPage} 页` : ''}
                        </span>
                    </div>

                    {items.length ? (
                        <div className="d-grid gap-3">
                            {items.map((post) => (
                                <article key={post.id} className={`card ${styles.postCard}`}>
                                    <div className="card-body">
                                        <h3 className={`${styles.postTitle} mb-2`}>
                                            <Link href={`/post/show/${post.id}`} className={styles.postLink}>
                                                {post.title}
                                            </Link>
                                        </h3>
                                        <p className={`${styles.postExcerpt} mb-3`}>
                                            {excerpt(post.content) || '暂无内容摘要'}
                                        </p>
                                        <div className="d-flex flex-wrap align-items-center gap-3 text-secondary small">
                                            {post.owner_name && <span>作者：{post.owner_name}</span>}
                                            <span>{formatDate(post.created_at)}</span>
                                            <Link href={`/post/show/${post.id}`} className={`ms-auto ${styles.readMore}`}>
                                                阅读全文 →
                                            </Link>
                                        </div>
                                    </div>
                                </article>
                            ))}
                        </div>
                    ) : (
                        <div className={`card ${styles.emptyCard} text-center py-5`}>
                            <div className="mb-3" style={{ fontSize: '2rem' }}>✍️</div>
                            <h5 className="mb-2">{total > 0 ? '这一页没有文章' : '还没有文章'}</h5>
                            {total > 0 ? (
                                <button
                                    type="button"
                                    className="btn btn-primary btn-sm"
                                    onClick={() => goToPage(1)}
                                >
                                    回到第一页
                                </button>
                            ) : (
                                <>
                                    <p className="text-secondary mb-3">写下第一篇，从这里开始记录。</p>
                                    {isLoggedIn && (
                                        <Link href="/post/edit" className="btn btn-primary btn-sm">去写文章</Link>
                                    )}
                                </>
                            )}
                        </div>
                    )}

                    {lastPage > 1 && (
                        <nav className="d-flex justify-content-center mt-4" aria-label="文章分页">
                            <ul className="pagination mb-0">
                                <li className={`page-item ${currentPage <= 1 ? 'disabled' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={currentPage <= 1}
                                        onClick={() => goToPage(currentPage - 1)}
                                    >上一页</button>
                                </li>
                                {pages.map((page) => (
                                    <li key={page} className={`page-item ${page === currentPage ? 'active' : ''}`}>
                                        <button
                                            type="button"
                                            className="page-link"
                                            aria-current={page === currentPage ? 'page' : undefined}
                                            onClick={() => goToPage(page)}
                                        >{page}</button>
                                    </li>
                                ))}
                                <li className={`page-item ${currentPage >= lastPage ? 'disabled' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        disabled={currentPage >= lastPage}
                                        onClick={() => goToPage(currentPage + 1)}
                                    >下一页</button>
                                </li>
                            </ul>
                        </nav>
                    )}
                </div>

                <aside className="col-lg-4">
                    <div className="d-grid gap-3">
                        <div className={`card ${styles.sideCard}`}>
                            <div className="card-body">
                                <h3 className={`${styles.sideTitle} mb-3`}>搜索文章</h3>
                                <input
                                    type="search"
                                    className="form-control form-control-sm"
                                    placeholder="搜索标题或内容..."
                                    aria-label="搜索文章"
                                />
                            </div>
                        </div>

                        <div className={`card ${styles.sideCard}`}>
                            <div className="card-body">
                                <h3 className={`${styles.sideTitle} mb-3`}>快速入口</h3>
                                <div className="d-grid gap-2">
                                    <Link href="/post/list" className="btn btn-sm btn-light border text-start">帖子列表</Link>
                                    {isLoggedIn && (
                                        <Link href="/post/edit" className="btn btn-sm btn-light border text-start">写篇文章</Link>
                                    )}
                                    {isAdmin && (
                                        <Link href="/log/list" className="btn btn-sm btn-light border text-start">日志列表</Link>
                                    )}
                                    {!isLoggedIn && (
                                        <Link href="/login" className="btn btn-sm btn-light border text-start">登录 / 注册</Link>
                                    )}
                                </div>
                            </div>
                        </div>

                        <div className={`card ${styles.sideCard}`}>
                            <div className="card-body">
                                <h3 className={`${styles.sideTitle} mb-3`}>关于本站</h3>
                                <p className="text-secondary small mb-3">
                                    写作 & 分享 & 记录
                                </p>
                                <dl className={`row mb-0 small ${styles.metaList}`}>
                                    <dt className="col-5 text-secondary">建于</dt>
                                    <dd className="col-7 mb-1">{startYear}</dd>
                                    <dt className="col-5 text-secondary">Version</dt>
                                    <dd className="col-7 mb-0">{version}</dd>
                                </dl>
                            </div>
                        </div>
                    </div>
                </aside>
            </div>
        </>
    );
}
