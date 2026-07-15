import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Search, Sparkles, Loader2, Plus } from 'lucide-react';
import dashboardService from '../services/dashboardService';
import SmartChart from '../components/analytics/SmartChart';
import { isNumericLike } from '../utils/numberCoercion';
import { useToast } from '../contexts/ToastContext';
import './DashboardDetail.css';

// Domain-agnostic label-column names: pick one of these for the X-axis when present.
const LABEL_KEYS = ['name', 'label', 'title', 'category', 'period', 'month', 'date', 'day', 'group'];
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const pickXKey = (rows) => {
    if (!rows || !rows[0]) return 'name';
    const keys = Object.keys(rows[0]);
    const found = keys.find(k => LABEL_KEYS.includes(k.toLowerCase()));
    if (found) return found;
    // Fallback: first non-ID, non-UUID, non-numeric column.
    const nonId = keys.find(k => {
        const val = rows[0][k]?.toString() || '';
        return !k.toLowerCase().includes('id') && !UUID_RE.test(val) && !isNumericLike(rows[0][k]);
    });
    return nonId || keys[0] || 'name';
};

const pickDataKeys = (rows) => {
    if (!rows || !rows[0]) return ['value'];
    const keys = Object.keys(rows[0]);
    const numeric = keys.filter(k => isNumericLike(rows[0][k]) && !k.toLowerCase().includes('id'));
    return numeric.length > 0 ? numeric : [keys[keys.length - 1]];
};

const DashboardDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { t } = useTranslation();
    const { showToast, showConfirm, showPrompt } = useToast();
    const [dashboard, setDashboard] = useState(null);
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');
    const [generating, setGenerating] = useState(false);
    const [cards, setCards] = useState([]);
    const [renderedData, setRenderedData] = useState({});

    const renderAllCards = React.useCallback(async (dashboardId) => {
        try {
            const results = await dashboardService.renderDashboard(dashboardId);
            const dataMap = {};
            results.forEach(res => {
                if (res.data) {
                    let chartData = res.data;
                    if (!Array.isArray(chartData)) {
                        if (Array.isArray(chartData.rows)) chartData = chartData.rows;
                        else if (Array.isArray(chartData.result)) chartData = chartData.result;
                        else if (Array.isArray(chartData.data)) chartData = chartData.data;
                        else { console.warn(`Card ${res.cardId} non-array data`, res.data); chartData = []; }
                    }
                    dataMap[res.cardId] = chartData;
                }
            });
            setRenderedData(dataMap);
        } catch (error) {
            console.error('Error rendering dashboard cards:', error);
            showToast(t('common.loadFailed'), 'error');
        }
    }, []);

    const loadDashboard = React.useCallback(async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getDashboard(id);
            setDashboard(data);
            setCards(data.cards || []);
            if (data.cards && data.cards.length > 0) renderAllCards(id);
        } catch (error) {
            console.error('Error loading dashboard:', error);
            showToast(t('common.loadFailed'), 'error');
        } finally {
            setLoading(false);
        }
    }, [id, renderAllCards]);

    useEffect(() => { loadDashboard(); }, [loadDashboard]);

    const handleDeleteCard = (cardId) => {
        showConfirm(t('dashboardsPage.detail.deleteCardConfirm'), async () => {
            try {
                await dashboardService.deleteCard(id, cardId);
                setCards(prev => prev.filter(c => c.id !== cardId));
                setRenderedData(prev => { const next = { ...prev }; delete next[cardId]; return next; });
                showToast(t('dashboardsPage.detail.cardDeleted'), 'success');
            } catch (error) {
                console.error('Error deleting card:', error);
                showToast(t('dashboardsPage.detail.cardDeleteFailed'), 'error');
            }
        });
    };

    const handleRenameCard = (card) => {
        showPrompt(t('dashboardsPage.detail.renameCard'), card.title || '', async (nextTitle) => {
            if (nextTitle === card.title) return;
            try {
                const updated = await dashboardService.updateCard(id, card.id, { title: nextTitle });
                setCards(prev => prev.map(c => c.id === card.id ? { ...c, title: updated.title } : c));
                showToast(t('dashboardsPage.detail.cardRenamed'), 'success');
            } catch (error) {
                console.error('Error renaming card:', error);
                showToast(t('dashboardsPage.detail.cardRenameFailed'), 'error');
            }
        });
    };

    const handleGenerateQuery = async (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        setGenerating(true);
        try {
            const newCard = await dashboardService.generateQuery(id, query);
            setCards(prev => [newCard, ...prev]);
            setQuery('');
            renderAllCards(id);
        } catch (error) {
            console.error('Error generating insight:', error);
            showToast(t('dashboardsPage.detail.generateFailed'), 'error');
        } finally {
            setGenerating(false);
        }
    };

    if (loading) {
        return (
            <div className="loading-overlay">
                <div className="loading-stack">
                    <Loader2 size={48} className="spin" style={{ color: 'var(--primary)' }} />
                    <span className="loading-label">{t('dashboardsPage.detail.initializing')}</span>
                </div>
            </div>
        );
    }

    if (!dashboard) {
        return (
            <div className="dashboard-detail-container">
                <div className="empty-intelligence-state">
                    <h3 className="empty-title">{t('dashboardsPage.detail.notFound')}</h3>
                    <button onClick={() => navigate('/analytics/dashboards')} className="action-btn-secondary" style={{ marginTop: '1rem' }}>
                        <ArrowLeft size={16} /> {t('dashboardsPage.detail.back')}
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="dashboard-detail-container">
            {/* Header */}
            <header className="dashboard-detail-header">
                <div className="header-left">
                    <button onClick={() => navigate('/analytics/dashboards')} className="btn-back-square" title={t('dashboardsPage.detail.back')}>
                        <ArrowLeft size={24} />
                    </button>
                    <div className="intelligence-title-lockup">
                        <div className="system-tag">
                            <Sparkles size={12} className="pulse-gold" />
                            <span>{t('dashboardsPage.detail.intelligenceLayer')}</span>
                            {dashboard?.isPublic && <span style={{ color: 'var(--text-muted)', opacity: 0.6 }}>• {t('dashboardsPage.detail.enterprise')}</span>}
                        </div>
                        <h1 className="dashboard-main-title">{dashboard?.title}</h1>
                        {dashboard?.description && <p className="dashboard-description-text">{dashboard.description}</p>}
                    </div>
                </div>
            </header>

            {/* AI Command Bar */}
            <section className="ai-command-container">
                <form onSubmit={handleGenerateQuery} className="ai-glass-input-wrapper">
                    <div className="sparkle-icon-animated">
                        {generating ? <Loader2 size={24} className="spin" /> : <Sparkles size={24} />}
                    </div>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder={t('dashboardsPage.detail.commandPlaceholder')}
                        className="ai-main-input"
                        disabled={generating}
                        autoFocus
                    />
                    <button type="submit" disabled={!query.trim() || generating} className="ai-submit-btn" title={t('dashboardsPage.detail.execute')}>
                        <Search size={22} />
                    </button>
                </form>
            </section>

            {/* Content Grid */}
            {cards.length === 0 ? (
                <div className="empty-intelligence-state">
                    <div className="empty-icon-wrapper">
                        <Sparkles size={40} className="pulse-gold" />
                    </div>
                    <h3 className="empty-title">{t('dashboardsPage.detail.emptyTitle')}</h3>
                    <p className="empty-subtitle">{t('dashboardsPage.detail.emptySubtitle')}</p>
                </div>
            ) : (
                <div className="dashboard-detail-grid">
                    {cards.map((card, index) => (
                        <div key={card.id || index} className="chart-card-container">
                            <SmartChart
                                title={card.title}
                                type={card.chartType?.toLowerCase() || 'bar'}
                                data={renderedData[card.id] || []}
                                onRename={card.id ? () => handleRenameCard(card) : undefined}
                                onDelete={card.id ? () => handleDeleteCard(card.id) : undefined}
                                xKey={pickXKey(renderedData[card.id])}
                                dataKeys={pickDataKeys(renderedData[card.id])}
                            />
                        </div>
                    ))}

                    {/* Ghost Add Card — focuses the AI command input */}
                    <div className="chart-card-container" onClick={() => document.querySelector('.ai-main-input')?.focus()}>
                        <div className="ghost-add-card">
                            <div className="ghost-add-icon"><Plus size={28} /></div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.15em' }}>
                                {t('dashboardsPage.detail.newSegment')}
                            </span>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DashboardDetailPage;
