import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BarChart3, Trash2, ChevronRight } from 'lucide-react';

/**
 * DashboardCard — dashboard summary in the grid. Click opens the detail/builder
 * view; the trash button deletes. Card count comes from `dashboard._count.cards`.
 */
const DashboardCard = ({ dashboard, onDelete }) => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const cardCount = dashboard?._count?.cards ?? 0;

    return (
        <div
            onClick={() => navigate(`/analytics/dashboards/${dashboard.id}`)}
            style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: '12px',
                padding: '20px',
                cursor: 'pointer',
                transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                position: 'relative',
            }}
            onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = 'var(--primary)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(var(--primary-rgb), 0.1)';
            }}
            onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = 'var(--border)';
                e.currentTarget.style.boxShadow = 'none';
            }}
        >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1, minWidth: 0 }}>
                    <BarChart3 size={20} style={{ color: 'var(--primary)', flexShrink: 0 }} />
                    <h3 style={{ color: 'var(--text-primary)', fontSize: '1rem', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {dashboard?.title || t('dashboardsPage.empty.title')}
                    </h3>
                </div>
                {onDelete && (
                    <button
                        onClick={(e) => { e.stopPropagation(); onDelete(); }}
                        title={t('common.delete')}
                        style={{
                            background: 'none', border: 'none', cursor: 'pointer',
                            color: 'var(--text-secondary)', padding: '4px', borderRadius: '4px',
                            transition: 'color 0.2s ease', flexShrink: 0,
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.color = 'var(--danger-color)'}
                        onMouseLeave={(e) => e.currentTarget.style.color = 'var(--text-secondary)'}
                    >
                        <Trash2 size={16} />
                    </button>
                )}
            </div>
            <p style={{ color: 'var(--text-secondary)', fontSize: '0.85rem', margin: '0 0 12px 0', lineHeight: '1.5', minHeight: '2.5em' }}>
                {dashboard?.description || t('dashboardsPage.noDescription')}
            </p>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                    fontSize: '10px', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.1em',
                    color: 'var(--primary)', background: 'rgba(var(--primary-rgb), 0.1)', padding: '3px 8px', borderRadius: '4px',
                }}>
                    {t('dashboardsPage.chartsCount', { count: cardCount })}
                </span>
                <ChevronRight size={16} style={{ color: 'var(--text-secondary)' }} />
            </div>
        </div>
    );
};

export default DashboardCard;
