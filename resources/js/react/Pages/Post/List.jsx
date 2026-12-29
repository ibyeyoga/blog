import React, { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import CommonList from '@/react/Components/List';

// 日期格式化
function formatDateTime(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function PostList({ canSeeOwner, createUrl, keyword, posts, pagination }) {
    const [kw, setKw] = useState(keyword);
    const [params, setParams] = useState({ keyword });
    const [pendingDelete, setPendingDelete] = useState(null);
    const [deleting, setDeleting] = useState(false);
    const [deleteError, setDeleteError] = useState('');
    const firstRender = useRef(true);

    // 搜索属于页面自身行为：防抖后更新查询参数，交给 CommonList 自行拼 url 加载
    useEffect(() => {
        if (firstRender.current) {
            firstRender.current = false;
            return;
        }
        const timer = setTimeout(() => setParams({ keyword: kw }), 300);
        return () => clearTimeout(timer);
    }, [kw]);

    // 删除交给 Inertia：服务端 redirect()->with('message') 会自动刷新共享 flash
    const confirmDelete = () => {
        if (!pendingDelete) return;
        setDeleteError('');
        setDeleting(true);
        router.post(`/post/del/${pendingDelete.id}`, {}, {
            preserveScroll: true,
            onError: () => setDeleteError({ message: '删除失败', type: 'error' }),
            onFinish: () => {
                setDeleting(false);
                setPendingDelete(null);
            },
        });
    };

    const columns = [
        { key: 'id', label: 'ID' },
        { key: 'title', label: '标题' },
        { key: 'content', label: '内容', render: (value) => value?.slice(0, 50) },
        { key: 'owner_name', label: '作者', canSee: () => canSeeOwner },
        { key: 'created_at', label: '创建时间', render: (value) => formatDateTime(value) },
        {
            key: 'actions',
            label: '操作',
            render: (_, post) => (
                <>
                    <Link href={`/post/edit/${post.id}`} className="btn btn-sm btn-primary me-1">编辑</Link>
                    <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => setPendingDelete(post)}
                    >删除</button>
                </>
            ),
        },
    ];

    return (
        <>
            <CommonList
                url="/post/list"
                params={params}
                data={posts}
                pagination={pagination}
                columns={columns}
                primaryKey="id"
                title="帖子列表"
                only={['posts', 'pagination', 'keyword']}
                notice={deleteError}
                toolbar={
                    <input
                        className="form-control mb-3"
                        placeholder="搜索标题或内容（服务端查询）"
                        value={kw}
                        onChange={(e) => setKw(e.target.value)}
                    />
                }
                headerActions={<Link href={createUrl} className="btn btn-sm btn-primary">发贴</Link>}
            />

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
