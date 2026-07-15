import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Sparkles } from 'lucide-react';
import { MMModal, MMSelect } from '../../sdk';
import './DashboardForm.css';

/**
 * DashboardForm — create/edit a dashboard.
 *
 * A dashboard's `scope` is the MicroMind chatflow role used to generate chart
 * cards (config/micromind.js). Ships one generic `default` scope; register more
 * agents (env chatflow → chatflows role → scopeMap) and add them to SCOPE_OPTIONS.
 *
 * Props: onSave(data) → { title, description, scope, isPublic }, onClose(), dashboard? (edit)
 */
const SCOPE_OPTIONS = [
    { value: 'default', labelKey: 'dashboardsPage.form.scopeDefault' },
];

const DashboardForm = ({ dashboard, onSave, onClose }) => {
    const { t } = useTranslation();

    const [formData, setFormData] = useState({
        title: dashboard?.title || '',
        description: dashboard?.description || '',
        scope: dashboard?.scope || 'default',
        isPublic: dashboard?.isPublic || false,
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (field, value) => setFormData(prev => ({ ...prev, [field]: value }));

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (!formData.title.trim()) {
            setError(t('dashboardsPage.form.errors.titleRequired'));
            return;
        }
        try {
            setLoading(true);
            await onSave?.(formData);
        } catch (err) {
            setError(err.message || t('dashboardsPage.form.errors.createFailed'));
        } finally {
            setLoading(false);
        }
    };

    return (
        <MMModal
            isOpen
            onClose={onClose}
            title={dashboard ? t('dashboardsPage.form.editTitle') : t('dashboardsPage.form.createTitle')}
        >
            <div className="df-badge">
                <Sparkles size={12} />
                <span>{t('dashboardsPage.form.badge')}</span>
            </div>

            {error && <div className="df-error">{error}</div>}

                <form onSubmit={handleSubmit} className="df-form">
                    <div className="df-field">
                        <label className="df-label">{t('dashboardsPage.form.dashboardTitle')}</label>
                        <input
                            type="text"
                            className="df-input"
                            value={formData.title}
                            onChange={(e) => handleChange('title', e.target.value)}
                            placeholder={t('dashboardsPage.form.titlePlaceholder')}
                            maxLength={100}
                        />
                    </div>

                    <div className="df-field">
                        <label className="df-label">{t('dashboardsPage.form.executiveDescription')}</label>
                        <textarea
                            className="df-textarea"
                            value={formData.description}
                            onChange={(e) => handleChange('description', e.target.value)}
                            placeholder={t('dashboardsPage.form.descriptionPlaceholder')}
                            rows={3}
                        />
                    </div>

                    <div className="df-field">
                        <label className="df-label">{t('dashboardsPage.form.scopeLabel')}</label>
                        <MMSelect
                            value={formData.scope}
                            onChange={(val) => handleChange('scope', val)}
                            options={SCOPE_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) }))}
                        />
                        <p className="df-help">{t('dashboardsPage.form.scopeHelp')}</p>
                    </div>

                    <div className="df-checkbox-group">
                        <label className="df-checkbox-label">
                            <input
                                type="checkbox"
                                className="df-checkbox"
                                checked={formData.isPublic}
                                onChange={(e) => handleChange('isPublic', e.target.checked)}
                            />
                            <span>{t('dashboardsPage.form.enterpriseVisibility')}</span>
                        </label>
                    </div>

                    <div className="df-actions">
                        <button type="button" className="df-cancel-btn" onClick={onClose} disabled={loading}>
                            {t('dashboardsPage.form.backToCockpit')}
                        </button>
                        <button type="submit" className="df-submit-btn" disabled={loading}>
                            {loading ? t('dashboardsPage.form.deploying') : t('dashboardsPage.form.deploy')}
                            {!loading && <Sparkles size={16} />}
                        </button>
                    </div>
                </form>
        </MMModal>
    );
};

export default DashboardForm;
