import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import axios from 'axios';

const csrfToken = document.querySelector('meta[name="csrf-token"]')?.content ?? '';
axios.defaults.headers.common['X-CSRF-TOKEN'] = csrfToken;

// 日期格式化
function formatDateTime(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function PostList({ canSeeOwner, createUrl, keyword, initialPosts, initialPagination }) {
    const [posts, setPosts] = useState(initialPosts);
    const [pagination, setPagination] = useState(initialPagination);
    const [kw, setKw] = useState(keyword);
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [pendingDelete, setPendingDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);

    const loadPosts = async (page = 1, search = kw) => {
        setLoading(true);
        try {
            const res = await axios.get('/post/api', { params: { page, keyword: search } });
            setPosts(res.data.posts);
            setPagination(res.data.pagination);
        } catch (err) {
            setMessage('加载失败：' + (err.response?.status ?? '网络错误'));
        } finally {
            setLoading(false);
        }
    };

    // kw 变化后防抖 300ms，再从服务端拉取
    useEffect(() => {
        const timer = setTimeout(() => {
            loadPosts(1, kw);
        }, 300);
        return () => clearTimeout(timer);
    }, [kw]);

    // 删除确认
    const confirmDelete = async () => {
        if (!pendingDelete) return;
        setDeleting(true);
        try {
            const res = await axios.post(`/post/del/${pendingDelete.id}`);
            setPosts((prev) => prev.filter((p) => p.id !== pendingDelete.id));
            setMessage(res.data.message);
            setPendingDelete(null);
        } catch (err) {
            setMessage(err.response?.data?.message || '删除失败');
            setPendingDelete(null);
        } finally {
            setDeleting(false);
        }
    };

    return (
        <>
            <div className="card">
                <div className="card-header">
                    <span>帖子列表</span>
                    <span className="float-end">
                        <a className="btn btn-sm btn-primary" href={createUrl}>发贴</a>
                    </span>
                </div>
                <div className="card-body">
                    {message && <div className="alert alert-info py-2">{message}</div>}
                    <input
                        className="form-control mb-3"
                        placeholder="搜索标题或内容（服务端查询）"
                        value={kw}
                        onChange={(e) => setKw(e.target.value)}
                    />
                    {loading && <div className="text-muted mb-2">加载中...</div>}
                    <table className="table table-bordered">
                        <thead>
                            <tr>
                                <th>ID</th>
                                <th>标题</th>
                                <th>内容</th>
                                {canSeeOwner && <th>作者</th>}
                                <th>创建时间</th>
                                <th>操作</th>
                            </tr>
                        </thead>
                        <tbody>
                            {posts.map((post) => (
                                <tr key={post.id}>
                                    <td>{post.id}</td>
                                    <td>{post.title}</td>
                                    <td>{post.content?.slice(0, 50)}</td>
                                    {canSeeOwner && <td>{post.owner_name}</td>}
                                    <td>{formatDateTime(post.created_at)}</td>
                                    <td>
                                        <a className="btn btn-sm btn-primary me-1" href={`/post/edit/${post.id}`}>编辑</a>
                                        <button
                                            type="button"
                                            className="btn btn-sm btn-danger"
                                            onClick={() => setPendingDelete(post)}
                                        >删除</button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="d-flex justify-content-center">
                        <ul className="pagination">
                            <li className={`page-item ${pagination.current_page <= 1 ? 'disabled' : ''}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => loadPosts(pagination.current_page - 1)}
                                >上一页</button>
                            </li>
                            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                                <li key={page} className={`page-item ${page === pagination.current_page ? 'active' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        onClick={() => loadPosts(page)}
                                    >{page}</button>
                                </li>
                            ))}
                            <li className={`page-item ${pagination.current_page >= pagination.last_page ? 'disabled' : ''}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => loadPosts(pagination.current_page + 1)}
                                >下一页</button>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {pendingDelete && (
                <div
                    className="modal d-block"
                    tabIndex="-1"
                    style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                    onClick={() => !deleting && setPendingDelete(null)}
                >
                    <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content">
                            <div className="modal-header">
                                <h5 className="modal-title">确认删除</h5>
                                <button
                                    type="button"
                                    className="btn-close"
                                    aria-label="关闭"
                                    disabled={deleting}
                                    onClick={() => setPendingDelete(null)}
                                />
                            </div>
                            <div className="modal-body">
                                确定要删除帖子 <strong>「{pendingDelete.title}」</strong> 吗？此操作不可撤销。
                            </div>
                            <div className="modal-footer">
                                <button
                                    type="button"
                                    className="btn btn-secondary"
                                    disabled={deleting}
                                    onClick={() => setPendingDelete(null)}
                                >取消</button>
                                <button
                                    type="button"
                                    className="btn btn-danger"
                                    disabled={deleting}
                                    onClick={confirmDelete}
                                >{deleting ? '删除中...' : '确认删除'}</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
}

const el = document.getElementById('post-list-root');
if (el) {
    const data = JSON.parse(document.getElementById('post-list-data').textContent);
    createRoot(el).render(
        <PostList
            canSeeOwner={data.canSeeOwner}
            createUrl={data.createUrl}
            keyword={data.keyword}
            initialPosts={data.posts}
            initialPagination={data.pagination}
        />
    );
}
