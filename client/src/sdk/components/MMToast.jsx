import React from 'react';
import './MMToast.css';

/**
 * MMToast - Single Toast Notification (presentational)
 *
 * State (list, timeouts) lives in the app layer — the template ships
 * client/src/contexts/ToastContext.jsx as the app-wide provider that renders
 * these. All strings are props (pass t() values).
 *
 * @param {string} type - 'success' | 'error' | 'warning' | 'info'
 * @param {string} message - Toast text
 * @param {function} onDismiss - Called when the × button is clicked
 */
const TYPE_GLYPHS = {
    success: '✓',
    error: '✕',
    warning: '⚠',
    info: 'ℹ'
};

const MMToast = ({ type = 'info', message, onDismiss, className = '' }) => {
    return (
        <div className={`mm-toast mm-toast--${type} ${className}`} role="status">
            <span className="mm-toast__icon">{TYPE_GLYPHS[type] || TYPE_GLYPHS.info}</span>
            <span className="mm-toast__message">{message}</span>
            {onDismiss && (
                <button
                    type="button"
                    className="mm-toast__close"
                    onClick={onDismiss}
                    aria-label="Dismiss"
                >
                    ×
                </button>
            )}
        </div>
    );
};

/**
 * MMToastStack - Fixed-position container for active toasts
 *
 * @param {Array} toasts - [{ id, message, type }]
 * @param {function} onDismiss - (id) => void
 */
export const MMToastStack = ({ toasts = [], onDismiss }) => {
    return (
        <div className="mm-toast-stack">
            {toasts.map((toast) => (
                <MMToast
                    key={toast.id}
                    type={toast.type}
                    message={toast.message}
                    onDismiss={onDismiss ? () => onDismiss(toast.id) : undefined}
                />
            ))}
        </div>
    );
};

export default MMToast;
