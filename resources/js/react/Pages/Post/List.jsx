import { useEffect, useRef, useState } from 'react';
import { Link, router } from '@inertiajs/react';
import CommonList from '@/react/Components/List';
import ConfirmModal from '@/react/Components/ConfirmModal';
import { excerpt } from '@/react/Utils/markdown';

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
    const confirmDelete = (post = pendingDelete) => {
        if (!post) return;
        setDeleteError('');
        setDeleting(true);
        router.post(`/post/del/${post.id}`, {}, {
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
        { key: 'content', label: '内容', render: (value) => excerpt(value, 50) },
        { key: 'owner_name', label: '作者', canSee: () => canSeeOwner },
        { key: 'created_at', label: '创建时间', render: (value) => formatDateTime(value) },
        {
            key: 'actions',
            label: '操作',
            render: (_, post) => (
                <>
                    <Link href={`/post/show/${post.id}?preview=1`} className="btn btn-sm btn-secondary me-1">预览</Link>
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
                        placeholder="搜索标题或内容"
                        value={kw}
                        onChange={(e) => setKw(e.target.value)}
                    />
                }
                headerActions={<Link href={createUrl} className="btn btn-sm btn-primary">发贴</Link>}
            />

            {pendingDelete && (
                <ConfirmModal
                    passThroughData={pendingDelete}
                    onClick={() => !deleting && setPendingDelete(null)}
                    onCancel={() => !deleting && setPendingDelete(null)}
                    onConfirm={confirmDelete}
                    loading={deleting}
                    modalSetting={{
                        title: '确认删除',
                        message: `确定要删除帖子「${pendingDelete.title}」吗？此操作不可撤销。`,
                        confirmText: deleting ? '删除中...' : '确认删除',
                    }}
                />
            )}
        </>
    );
}
