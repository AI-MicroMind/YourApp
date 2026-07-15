/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { MMModal, MMButton, MMInput, MMToastStack } from '../sdk';

const ToastContext = createContext(null);

export const useToast = () => {
    const ctx = useContext(ToastContext);
    if (!ctx) throw new Error('useToast must be used within ToastProvider');
    return ctx;
};

/* ─── Toast Provider ───
 * App-wide toast + confirm/prompt dialogs, rendered with the SDK primitives
 * (MMToastStack, MMModal, MMButton, MMInput). Wrap the app once
 * (client/src/main.jsx) and call useToast() anywhere:
 *   const { showToast } = useToast();
 *   showToast('Saved', 'success');
 */
export const ToastProvider = ({ children }) => {
    const { t } = useTranslation();
    const [toasts, setToasts] = useState([]);
    const [confirmState, setConfirmState] = useState(null);
    const [promptState, setPromptState] = useState(null);
    const toastId = useRef(0);

    const showToast = useCallback((message, type = 'info') => {
        const id = ++toastId.current;
        setToasts(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setToasts(prev => prev.filter(t => t.id !== id));
        }, 4000);
    }, []);

    const dismissToast = useCallback((id) => {
        setToasts(prev => prev.filter(t => t.id !== id));
    }, []);

    const showConfirm = useCallback((message, onConfirm, onCancel) => {
        setConfirmState({ message, onConfirm, onCancel });
    }, []);

    const handleConfirm = useCallback(() => {
        confirmState?.onConfirm?.();
        setConfirmState(null);
    }, [confirmState]);

    const handleCancel = useCallback(() => {
        confirmState?.onCancel?.();
        setConfirmState(null);
    }, [confirmState]);

    const showPrompt = useCallback((message, defaultValue, onConfirm, onCancel) => {
        setPromptState({ message, defaultValue: defaultValue ?? '', onConfirm, onCancel });
    }, []);

    return (
        <ToastContext.Provider value={{ showToast, showConfirm, showPrompt }}>
            {children}

            {/* ─── Toast Stack (SDK) ─── */}
            <MMToastStack toasts={toasts} onDismiss={dismissToast} />

            {/* ─── Confirm Dialog (SDK modal) ─── */}
            {confirmState && (
                <MMModal
                    isOpen
                    onClose={handleCancel}
                    title={t('common.pleaseConfirm')}
                    size="sm"
                    footer={
                        <>
                            <MMButton variant="ghost" onClick={handleCancel}>
                                {t('common.cancel')}
                            </MMButton>
                            <MMButton variant="gold" onClick={handleConfirm}>
                                {t('common.confirm')}
                            </MMButton>
                        </>
                    }
                >
                    <p style={{ margin: 0, whiteSpace: 'pre-line', lineHeight: 1.55 }}>
                        {confirmState.message}
                    </p>
                </MMModal>
            )}

            {/* ─── Prompt Dialog (SDK modal + input) ─── */}
            {promptState && (
                <PromptDialog
                    message={promptState.message}
                    defaultValue={promptState.defaultValue}
                    onConfirm={(value) => {
                        promptState.onConfirm?.(value);
                        setPromptState(null);
                    }}
                    onCancel={() => {
                        promptState.onCancel?.();
                        setPromptState(null);
                    }}
                />
            )}
        </ToastContext.Provider>
    );
};

const PromptDialog = ({ message, defaultValue, onConfirm, onCancel }) => {
    const { t } = useTranslation();
    const [value, setValue] = useState(defaultValue);

    const submit = () => {
        const trimmed = value.trim();
        if (!trimmed) return;
        onConfirm(trimmed);
    };

    return (
        <MMModal
            isOpen
            onClose={onCancel}
            title={message}
            size="sm"
            footer={
                <>
                    <MMButton variant="ghost" onClick={onCancel}>
                        {t('common.cancel')}
                    </MMButton>
                    <MMButton variant="gold" onClick={submit}>
                        {t('common.save')}
                    </MMButton>
                </>
            }
        >
            <MMInput
                value={value}
                onChange={(e) => setValue(e.target.value)}
                autoFocus
                onFocus={(e) => e.target.select()}
                onKeyDown={(e) => {
                    if (e.key === 'Enter') submit();
                }}
            />
        </MMModal>
    );
};
