import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, Search, LayoutDashboard, Loader2, Sparkles } from 'lucide-react';
import dashboardService from '../services/dashboardService';
import DashboardCard from '../components/analytics/DashboardCard';
import DashboardForm from '../components/analytics/DashboardForm';
import { useToast } from '../contexts/ToastContext';
import './DashboardsPage.css';

const DashboardsPage = () => {
    const { t } = useTranslation();
    const { showConfirm, showToast } = useToast();
    const [dashboards, setDashboards] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [managerName, setManagerName] = useState('Manager');

    useEffect(() => {
        fetchDashboards();

        // Load manager name from local storage
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                if (user.displayName || user.name) {
                    setManagerName(user.displayName || user.name);
                }
            } catch (e) {
                console.error('Failed to parse user data');
            }
        }
    }, []);

    const fetchDashboards = async () => {
        try {
            setLoading(true);
            const data = await dashboardService.getMyDashboards();
            setDashboards(data);
        } catch (error) {
            console.error('Error fetching dashboards:', error);
            showToast(t('common.loadFailed'), 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleCreateDashboard = async (formData) => {
        // Errors propagate to DashboardForm, which shows them inline.
        await dashboardService.createDashboard(formData);
        fetchDashboards();
        setShowCreateModal(false);
    };

    const handleDeleteDashboard = async (id) => {
        showConfirm(t('dashboardsPage.confirmDelete'), async () => {
            try {
                await dashboardService.deleteDashboard(id);
                fetchDashboards();
            } catch (error) {
                console.error('Error deleting dashboard:', error);
                showToast(t('common.actionFailed'), 'error');
            }
        });
    };

    const filteredDashboards = dashboards.filter(dash =>
        dash.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (dash.description && dash.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    return (
        <div className="dashboards-container">
            {/* Executive Header */}
            <div className="dashboards-header">
                <div className="header-title-area">
                    <div className="header-cockpit-label">
                        <Sparkles size={14} />
                        <span>{t('dashboardsPage.cockpit')}</span>
                    </div>
                    <h1>{t('dashboardsPage.title')}</h1>
                    <p>{t('dashboardsPage.welcome', { name: managerName })}</p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="create-btn"
                >
                    <Plus size={20} />
                    <span>{t('dashboardsPage.createDashboard')}</span>
                </button>
            </div>

            {/* Search Section */}
            <div className="search-section">
                <div className="search-input-wrapper">
                    <Search className="search-icon-pos" size={18} />
                    <input
                        type="text"
                        placeholder={t('dashboardsPage.searchPlaceholder')}
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="dash-search-input"
                    />
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="dashboards-loading">
                    <Loader2 className="spinner" size={40} />
                    <p>{t('dashboardsPage.syncing')}</p>
                </div>
            ) : filteredDashboards.length > 0 ? (
                <div className="dashboards-grid">
                    {filteredDashboards.map(dashboard => (
                        <DashboardCard
                            key={dashboard.id}
                            dashboard={dashboard}
                            onDelete={() => handleDeleteDashboard(dashboard.id)}
                        />
                    ))}
                </div>
            ) : (
                <div className="empty-dashboards-container">
                    <div className="empty-icon-wrapper">
                        <LayoutDashboard size={48} />
                    </div>
                    <div>
                        <h3>{t('dashboardsPage.empty.title')}</h3>
                        <p>{t('dashboardsPage.empty.subtitle')}</p>
                    </div>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="empty-create-btn"
                    >
                        <Plus size={20} />
                        <span>{t('dashboardsPage.empty.create')}</span>
                    </button>
                </div>
            )}

            {showCreateModal && (
                <DashboardForm
                    onSave={handleCreateDashboard}
                    onClose={() => setShowCreateModal(false)}
                />
            )}
        </div>
    );
};

export default DashboardsPage;
