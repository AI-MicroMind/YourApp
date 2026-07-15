import React from 'react';
import './MMEmptyState.css';

/**
 * MMEmptyState - Friendly "nothing here yet" panel
 *
 * All strings are props — pass t() values from the app.
 *
 * @param {Component} icon - Optional icon component (e.g. a lucide-react icon)
 * @param {string} title - Headline (required)
 * @param {string} subtitle - Supporting line
 * @param {string} actionLabel - Optional call-to-action button label
 * @param {function} onAction - Click handler for the action button
 */
const MMEmptyState = ({
    icon: Icon = null,
    title,
    subtitle = '',
    actionLabel = '',
    onAction = null,
    className = ''
}) => {
    return (
        <div className={`mm-empty-state ${className}`}>
            {Icon && (
                <div className="mm-empty-state__icon">
                    <Icon size={40} />
                </div>
            )}
            <h3 className="mm-empty-state__title">{title}</h3>
            {subtitle && <p className="mm-empty-state__subtitle">{subtitle}</p>}
            {actionLabel && onAction && (
                <button type="button" className="mm-empty-state__action" onClick={onAction}>
                    {actionLabel}
                </button>
            )}
        </div>
    );
};

export default MMEmptyState;
