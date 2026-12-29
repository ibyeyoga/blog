import CommonList from '@/react/Components/List';

// 日期格式化
function formatDateTime(value) {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return value;
    const pad = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export default function LogList({ data = [], pagination }){
    const columns = [
        {'key': 'id', 'label': 'ID'},
        {'key': 'operation', 'label': '操作'},
        {'key': 'target_id', 'label': '目标id'},
        {'key': 'user_name', 'label': '用户'},
        {'key': 'created_at', 'label': '创建时间', render: (value) => formatDateTime(value)},
        {'key': 'updated_at', 'label': '更新时间', render: (value) => formatDateTime(value)},
    ];
    
    return (
        <>
            <CommonList 
                columns={columns}
                data={data}
                pagination={pagination}
                primaryKey="id"
                url="/log/list"
                only={['data', 'pagination', 'flash']}
                title="日志列表"
            />
        </>
    );
}