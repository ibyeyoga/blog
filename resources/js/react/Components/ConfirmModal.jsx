import { useState } from 'react';

const defaultModalSetting = {
    title: '确认',
    message: '',
    confirmText: '确认',
    cancelText: '取消',
    loadingText: '处理中...'
}

const NOOP = () => {}

export default function ConfirmModal ({passThroughData = {}, onClick=NOOP, onConfirm = NOOP, onCancel = NOOP, loading = false, modalSetting = {}}) {
    const [isLoading, setIsLoading] = useState(false);

    const title = modalSetting.title ? modalSetting.title : defaultModalSetting.title;
    const confirmText = modalSetting.confirmText ? modalSetting.confirmText : defaultModalSetting.confirmText;
    const cancelText = modalSetting.cancelText ? modalSetting.cancelText : defaultModalSetting.cancelText;
    const loadingText = modalSetting.loadingText ? modalSetting.loadingText : defaultModalSetting.loadingText;
    const message = modalSetting.message ? modalSetting.message : defaultModalSetting.message;

    return (
        <>
            <div
                className="modal d-block"
                tabIndex="-1"
                style={{ backgroundColor: 'rgba(0, 0, 0, 0.5)' }}
                onClick={onClick}
            >
                <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                    <div className="modal-content">
                        <div className="modal-header">
                            <h5 className="modal-title">{title}</h5>
                            <button
                                type="button"
                                className="btn-close"
                                aria-label="关闭"
                                disabled={isLoading || loading}
                                onClick={onCancel}
                            />
                        </div>
                        <div className="modal-body">
                            {message}
                        </div>
                        <div className="modal-footer">
                            <button
                                type="button"
                                className="btn btn-secondary"
                                disabled={isLoading || loading}
                                onClick={onCancel}
                            >{cancelText}</button>
                            <button
                                type="button"
                                className="btn btn-danger"
                                disabled={isLoading || loading}
                                onClick={async () => {
                                    setIsLoading(true);
                                    try {
                                        await onConfirm(passThroughData);
                                    } finally {
                                        setIsLoading(false);
                                    }
                                }}
                            >{isLoading || loading ? loadingText : confirmText}</button>
                        </div>
                    </div>
                </div>
            </div>
        </>
    );
}