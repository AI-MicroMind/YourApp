import React from 'react';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../contexts/ThemeContext';
import { themes } from '../config/themes';
import './ThemePicker.css';

/**
 * Palette gallery for Settings → Appearance.
 *
 * Each card's preview carries its own data-theme/data-palette attributes, so
 * the swatches resolve that palette's REAL tokens from theme.css — no color
 * values live in this component.
 */

const CATEGORIES = [
    { id: 'b2b', labelKey: 'settings.appearance.categoryB2b', defaultLabel: 'Business (B2B)' },
    { id: 'b2c', labelKey: 'settings.appearance.categoryB2c', defaultLabel: 'Consumer (B2C)' },
];

const ThemePicker = () => {
    const { t } = useTranslation();
    const { mode, palette, setPalette } = useTheme();

    return (
        <div className="theme-picker">
            <div className="theme-picker-info">
                <h3>{t('settings.appearance.themeGallery', 'Color theme')}</h3>
                <p>{t('settings.appearance.themeGalleryDescription', 'Pick the palette that matches your brand and audience')}</p>
            </div>
            {CATEGORIES.map((cat) => (
                <div key={cat.id} className="theme-picker-group">
                    <div className="theme-picker-group-label">{t(cat.labelKey, cat.defaultLabel)}</div>
                    <div className="theme-picker-grid">
                        {themes.filter((th) => th.category === cat.id).map((th) => (
                            <button
                                key={th.id}
                                type="button"
                                className={`theme-card${palette === th.id ? ' active' : ''}`}
                                onClick={() => setPalette(th.id)}
                                aria-pressed={palette === th.id}
                            >
                                <span className="theme-card-preview" data-theme={mode} data-palette={th.id} aria-hidden="true">
                                    <span className="tp-sidebar"><span className="tp-dot" /></span>
                                    <span className="tp-body">
                                        <span className="tp-line tp-line-strong" />
                                        <span className="tp-line" />
                                        <span className="tp-chip-row">
                                            <span className="tp-btn" />
                                            <span className="tp-accent" />
                                        </span>
                                    </span>
                                </span>
                                <span className="theme-card-meta">
                                    <span className="theme-card-name">{t(th.labelKey, th.defaultLabel)}</span>
                                    <span className="theme-card-desc">{t(th.descKey, th.defaultDesc)}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
};

export default ThemePicker;
