import React, { useEffect, useRef, useState } from 'react';
import { Head, router, usePage } from '@inertiajs/react';

const EMPTY_ARRAY = [];
const EMPTY_PARAMS = {};
const NOOP = () => {};
const DEFAULT_PAGINATION = { current_page: 1, last_page: 1 };
const AUTO_CLOSE_SECONDS = 3;

// 识别提示类型：错误/警告常驻，成功/普通信息 3 秒后自动关闭
function resolveNotice(raw, noticeType) {
    if (!raw) return null;
    const message = typeof raw === 'string' ? raw : raw.message;
    if (!message) return null;

    let type = noticeType || (typeof raw === 'object' ? raw.type : '') || '';
    if (!type) {
        if (/(失败|错误|异常|error|fail)/i.test(message)) type = 'error';
        else if (/(警告|权限|warning)/i.test(message)) type = 'warning';
        else if (/(成功|success)/i.test(message)) type = 'success';
        else type = 'info';
    }

    const color = { error: 'danger', warning: 'warning', success: 'success', info: 'primary' }[type] || 'primary';
    return {
        message,
        sticky: type === 'error' || type === 'warning',
        borderColor: `4px solid var(--bs-${color})`,
    };
}

/**
 * 通用列表：负责提示条、表头、表格、分页；url 与查询参数由组件内部拼接后 loadData。
 * params 由外部页面组装（如 { keyword }），变化时组件自动从第 1 页重新加载。
 * columns: [{ key, label, canSee?, render?(value, item) }]
 */
export default function List({
    url = '',
    params = EMPTY_PARAMS,
    data = EMPTY_ARRAY,
    pagination = DEFAULT_PAGINATION,
    columns = EMPTY_ARRAY,
    primaryKey = 'id',
    title = 'List',
    headerActions = null,
    toolbar = null,
    notice: externalNotice = '',
    noticeType = '',
    onFinish = NOOP,
    only = EMPTY_ARRAY,
    preserveState = true,
    preserveScroll = true,
    replace = false,
}) {
    const { flash } = usePage().props;
    const [localNotice, setLocalNotice] = useState('');
    const [dismissed, setDismissed] = useState(false);
    const [countdown, setCountdown] = useState(0);

    const items = Array.isArray(data) ? data : EMPTY_ARRAY;
    const visibleColumns = columns.filter((column) => !column.canSee || column.canSee());
    const rawNotice = externalNotice || localNotice || flash?.message;
    const notice = resolveNotice(rawNotice, noticeType);

    useEffect(() => {
        setDismissed(false);
        if (!notice || notice.sticky) {
            setCountdown(0);
            return;
        }
        setCountdown(AUTO_CLOSE_SECONDS);
        const interval = setInterval(() => setCountdown((s) => Math.max(s - 1, 0)), 1000);
        const timer = setTimeout(() => setDismissed(true), AUTO_CLOSE_SECONDS * 1000);
        return () => {
            clearInterval(interval);
            clearTimeout(timer);
        };
    }, [rawNotice, noticeType]);

    const loadData = (page = 1, options = {}) => {
        setLocalNotice('');
        router.get(url, { ...params, page }, {
            only,
            preserveState,
            preserveScroll,
            replace: options.replace ?? replace,
            onFinish,
        });
    };
    // 让外部 params 变化时的自动重载始终拿到最新闭包，但不因函数身份变化重复触发
    const loadDataRef = useRef(loadData);
    loadDataRef.current = loadData;

    // 外部组装的查询参数变化 → 回到第 1 页重新加载
    const paramsKey = JSON.stringify(params);
    const lastParamsKey = useRef(paramsKey);
    useEffect(() => {
        if (lastParamsKey.current === paramsKey) return;
        lastParamsKey.current = paramsKey;
        loadDataRef.current(1, { replace: true });
    }, [paramsKey]);

    return (
        <>
            <Head title={title} />

            {notice && !dismissed && (
                <div
                    className="toast-container position-fixed top-50 start-50 translate-middle p-3"
                    style={{ zIndex: 1080, width: 'auto', minWidth: 280 }}
                >
                    <div
                        className="toast show"
                        style={{ borderLeft: notice.borderColor }}
                        role="alert"
                        aria-live="assertive"
                        aria-atomic="true"
                    >
                        <div className="toast-header">
                            <strong className="me-auto">
                                提示{countdown > 0 ? `（${countdown}s 后自动关闭）` : ''}
                            </strong>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="关闭"
                                onClick={() => setDismissed(true)}
                            />
                        </div>
                        <div className="toast-body">{notice.message}</div>
                    </div>
                </div>
            )}

            <div className="card">
                <div className="card-header">
                    <span>{title}</span>
                    <span className="float-end">{headerActions}</span>
                </div>
                <div className="card-body">
                    {toolbar}
                    <table className="table table-bordered">
                        <thead>
                            <tr>
                                {visibleColumns.map((column) => (
                                    <th key={column.key}>{column.label}</th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item[primaryKey]}>
                                    {visibleColumns.map((column) => (
                                        <td key={column.key}>
                                            {column.render
                                                ? column.render(item[column.key], item)
                                                : item[column.key]}
                                        </td>
                                    ))}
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
                                    onClick={() => loadData(pagination.current_page - 1)}
                                >上一页</button>
                            </li>
                            {Array.from({ length: pagination.last_page }, (_, i) => i + 1).map((page) => (
                                <li key={page} className={`page-item ${page === pagination.current_page ? 'active' : ''}`}>
                                    <button
                                        type="button"
                                        className="page-link"
                                        onClick={() => loadData(page)}
                                    >{page}</button>
                                </li>
                            ))}
                            <li className={`page-item ${pagination.current_page >= pagination.last_page ? 'disabled' : ''}`}>
                                <button
                                    type="button"
                                    className="page-link"
                                    onClick={() => loadData(pagination.current_page + 1)}
                                >下一页</button>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </>
    );
}
