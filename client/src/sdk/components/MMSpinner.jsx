import React from 'react';
import './MMSpinner.css';

/**
 * MMSpinner - Loading Indicator
 *
 * @param {string} size - 'sm' | 'md' | 'lg'
 * @param {string} label - Optional text under the spinner (pass a t() value)
 * @param {boolean} fullPage - Center within the full viewport (route/page loads)
 */
const MMSpinner = ({
    size = 'md',
    label = '',
    fullPage = false,
    className = ''
}) => {
    const spinner = (
        <div className={`mm-spinner ${fullPage ? '' : className}`} role="status" aria-live="polite">
            <div className={`mm-spinner__ring mm-spinner__ring--${size}`} />
            {label && <span className="mm-spinner__label">{label}</span>}
        </div>
    );

    if (fullPage) {
        return <div className={`mm-spinner-fullpage ${className}`}>{spinner}</div>;
    }
    return spinner;
};

export default MMSpinner;
