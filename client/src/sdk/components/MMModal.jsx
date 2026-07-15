import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import './MMModal.css';

/**
 * MMModal - Overlay Dialog
 *
 * Presentational only: open/close state lives in the caller, and all strings
 * are props (pass t() values). Body content is `children`; put action buttons
 * in the `footer` slot.
 *
 * @param {boolean} isOpen - Show/hide the modal
 * @param {function} onClose - Called on X button, backdrop click, or Escape
 * @param {string} title - Header title
 * @param {ReactNode} footer - Optional footer slot (action buttons)
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {boolean} closeOnBackdrop - Click outside to close (default true)
 */
const MMModal = ({
    isOpen,
    onClose,
    title = '',
    children,
    footer = null,
    size = 'md',
    closeOnBackdrop = true,
    className = ''
}) => {
    useEffect(() => {
        if (!isOpen) return undefined;
        const handleKey = (e) => {
            if (e.key === 'Escape') onClose?.();
        };
        document.addEventListener('keydown', handleKey);
        return () => document.removeEventListener('keydown', handleKey);
    }, [isOpen, onClose]);

    if (!isOpen) return null;

    return (
        <div
            className="mm-modal-overlay"
            onClick={closeOnBackdrop ? onClose : undefined}
        >
            <div
                className={`mm-modal mm-modal--${size} ${className}`}
                role="dialog"
                aria-modal="true"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="mm-modal__header">
                    <h3 className="mm-modal__title">{title}</h3>
                    <button
                        type="button"
                        className="mm-modal__close"
                        onClick={onClose}
                        aria-label="Close"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="mm-modal__body">{children}</div>
                {footer && <div className="mm-modal__footer">{footer}</div>}
            </div>
        </div>
    );
};

export default MMModal;
