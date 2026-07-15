import React, { useEffect, useState, useCallback } from 'react';
import appService from '../services/appService';
import { MMSelect } from '../sdk';
import { useTranslation } from 'react-i18next';
import { useToast } from '../contexts/ToastContext';

/**
 * DocumentsLibrary — generic document browser.
 *
 * Lists documents returned by GET /api/app/documents and lets the user
 * filter by type, date range, and name. Wire the backend endpoint to the
 * `Document` Prisma model + S3 to make it live. Document shape expected:
 *   { id, name, type, uploadedBy, createdAt, size, url }
 */
const DocumentsLibrary = () => {
    const { t } = useTranslation();
    const { showToast } = useToast();
    const [documents, setDocuments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        type: 'all',
        startDate: (() => {
            const date = new Date();
            date.setDate(date.getDate() - 30); // Last 30 days
            return date.toISOString().split('T')[0];
        })(),
        endDate: new Date().toISOString().split('T')[0],
        searchQuery: ''
    });

    // Load documents
    const loadDocuments = useCallback(async () => {
        setLoading(true);
        try {
            const res = await appService.getDocuments({
                type: filters.type,
                startDate: filters.startDate,
                endDate: filters.endDate
            });

            // Normalize SDK envelope ({ data: [...] }) or a raw array
            const list = Array.isArray(res) ? res : (res?.data || []);

            let filtered = list;

            // Filter by type
            if (filters.type !== 'all') {
                filtered = filtered.filter(doc => doc.type === filters.type);
            }

            // Filter by search query (name)
            if (filters.searchQuery) {
                const query = filters.searchQuery.toLowerCase();
                filtered = filtered.filter(doc =>
                    (doc.name || '').toLowerCase().includes(query)
                );
            }

            // Sort by date (newest first)
            filtered.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

            setDocuments(filtered);
        } catch (error) {
            console.error('Failed to load documents', error);
            setDocuments([]);
            showToast(t('common.loadFailed'), 'error');
        } finally {
            setLoading(false);
        }
    }, [filters]);

    useEffect(() => {
        loadDocuments();
    }, [loadDocuments]);

    const handleFilterChange = (filterName, value) => {
        setFilters(prev => ({ ...prev, [filterName]: value }));
    };

    const handleDownload = (doc) => {
        if (doc.url) window.open(doc.url, '_blank');
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'pdf': return t('documents.types.pdf');
            case 'image': return t('documents.types.image');
            case 'spreadsheet': return t('documents.types.spreadsheet');
            case 'document': return t('documents.types.document');
            default: return t('documents.types.other');
        }
    };

    const formatSize = (bytes) => {
        if (!bytes && bytes !== 0) return '—';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    };

    return (
        <div className="dashboard-container" style={{ paddingBottom: '2rem' }}>
            <div style={{ padding: '0 2rem 2rem 2rem', maxWidth: '1400px', margin: '0 auto' }}>
                {/* Header */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
                    <div>
                        <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: '0 0 0.5rem 0', fontWeight: '600' }}>
                            {t('documents.title')}
                        </h2>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>
                            {t('documents.subtitle')}
                        </p>
                    </div>

                    {/* Filters */}
                    <div style={{
                        marginBottom: '0',
                        padding: '1.5rem',
                        display: 'flex',
                        gap: '1.5rem',
                        alignItems: 'flex-end',
                        flexWrap: 'wrap',
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: '12px',
                        border: '1px solid var(--border)'
                    }}>
                        {/* Type Filter */}
                        <div style={{ flex: '1 1 220px', minWidth: '200px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                {t('documents.filters.type')}
                            </label>
                            <MMSelect
                                value={filters.type}
                                onChange={(value) => handleFilterChange('type', value)}
                                options={[
                                    { value: 'all', label: t('documents.filters.allTypes') },
                                    { value: 'pdf', label: t('documents.types.pdf') },
                                    { value: 'image', label: t('documents.types.image') },
                                    { value: 'spreadsheet', label: t('documents.types.spreadsheet') },
                                    { value: 'document', label: t('documents.types.document') },
                                    { value: 'other', label: t('documents.types.other') }
                                ]}
                            />
                        </div>

                        {/* Start Date */}
                        <div style={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                {t('documents.filters.startDate')}
                            </label>
                            <input
                                type="date"
                                value={filters.startDate}
                                onChange={(e) => handleFilterChange('startDate', e.target.value)}
                                style={{
                                    width: '100%',
                                    height: '42px',
                                    padding: '0 0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border)',
                                    backgroundColor: 'var(--bg-surface)',
                                    fontSize: '0.95rem',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    colorScheme: document.documentElement.getAttribute('data-theme') || 'dark'
                                }}
                            />
                        </div>

                        {/* End Date */}
                        <div style={{ flex: '1 1 200px', minWidth: '180px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                {t('documents.filters.endDate')}
                            </label>
                            <input
                                type="date"
                                value={filters.endDate}
                                onChange={(e) => handleFilterChange('endDate', e.target.value)}
                                style={{
                                    width: '100%',
                                    height: '42px',
                                    padding: '0 0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border)',
                                    backgroundColor: 'var(--bg-surface)',
                                    fontSize: '0.95rem',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    boxSizing: 'border-box',
                                    colorScheme: document.documentElement.getAttribute('data-theme') || 'dark'
                                }}
                            />
                        </div>

                        {/* Search */}
                        <div style={{ flex: '1 1 280px', minWidth: '250px' }}>
                            <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>
                                {t('documents.filters.search')}
                            </label>
                            <input
                                type="text"
                                value={filters.searchQuery}
                                onChange={(e) => handleFilterChange('searchQuery', e.target.value)}
                                placeholder={t('documents.filters.searchPlaceholder')}
                                style={{
                                    width: '100%',
                                    height: '42px',
                                    padding: '0 0.75rem',
                                    borderRadius: '8px',
                                    border: '1px solid var(--border)',
                                    backgroundColor: 'var(--bg-surface)',
                                    fontSize: '0.95rem',
                                    color: 'var(--text-primary)',
                                    outline: 'none',
                                    boxSizing: 'border-box'
                                }}
                            />
                        </div>
                    </div>

                    {/* Results Count */}
                    <div>
                        <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>
                            <strong style={{ color: 'var(--primary)', fontSize: '1.1rem' }}>{documents.length}</strong> {t('documents.stats.found')}
                        </p>
                    </div>
                </div>

                {/* Table */}
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--text-secondary)' }}>
                        <div className="spinner" style={{ marginBottom: '1rem' }}></div>
                        {t('common.loading')}
                    </div>
                ) : documents.length === 0 ? (
                    <div style={{
                        textAlign: 'center',
                        padding: '4rem',
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: '12px',
                        border: '1px dashed var(--border)',
                        color: 'var(--text-secondary)'
                    }}>
                        <span style={{ fontSize: '3rem' }}>📁</span>
                        <h3 style={{ fontSize: '1.1rem', color: 'var(--text-primary)', marginTop: '1rem', marginBottom: '0.5rem' }}>
                            {t('documents.empty.title')}
                        </h3>
                        <p style={{ fontSize: '0.9rem' }}>
                            {t('documents.empty.subtitle')}
                        </p>
                    </div>
                ) : (
                    <div style={{
                        backgroundColor: 'var(--bg-surface)',
                        borderRadius: '12px',
                        border: '1px solid var(--border)',
                        overflow: 'hidden'
                    }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                                <tr style={{ backgroundColor: 'var(--bg-hover)', borderBottom: '2px solid var(--border)' }}>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.name')}
                                    </th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.type')}
                                    </th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.uploadedBy')}
                                    </th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.date')}
                                    </th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.size')}
                                    </th>
                                    <th style={{ padding: '1rem 1.5rem', textAlign: 'center', fontSize: '0.875rem', fontWeight: '700', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                                        {t('documents.table.actions')}
                                    </th>
                                </tr>
                            </thead>
                            <tbody>
                                {documents.map((doc, index) => (
                                    <tr
                                        key={doc.id || index}
                                        style={{
                                            borderBottom: index < documents.length - 1 ? '1px solid var(--border)' : 'none',
                                            transition: 'background-color 0.2s'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-hover')}
                                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                    >
                                        {/* Name */}
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ fontSize: '0.95rem', fontWeight: '600', color: 'var(--text-primary)' }}>
                                                {doc.name || '—'}
                                            </span>
                                        </td>

                                        {/* Type */}
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                padding: '0.375rem 0.875rem',
                                                borderRadius: '6px',
                                                backgroundColor: 'var(--bg-hover)',
                                                border: '1px solid var(--border)',
                                                fontSize: '0.85rem',
                                                fontWeight: '600',
                                                color: 'var(--text-primary)'
                                            }}>
                                                {getTypeLabel(doc.type)}
                                            </span>
                                        </td>

                                        {/* Uploaded By */}
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-secondary)' }}>
                                                {doc.uploadedBy || '—'}
                                            </span>
                                        </td>

                                        {/* Date */}
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                                                {doc.createdAt ? new Date(doc.createdAt).toLocaleDateString() : '—'}
                                            </span>
                                        </td>

                                        {/* Size */}
                                        <td style={{ padding: '1rem 1.5rem' }}>
                                            <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', fontFamily: 'monospace' }}>
                                                {formatSize(doc.size)}
                                            </span>
                                        </td>

                                        {/* Actions */}
                                        <td style={{ padding: '1rem 1.5rem', textAlign: 'center' }}>
                                            <button
                                                onClick={() => handleDownload(doc)}
                                                style={{
                                                    padding: '0.5rem 1rem',
                                                    borderRadius: '6px',
                                                    border: '1px solid var(--primary)',
                                                    backgroundColor: 'transparent',
                                                    color: 'var(--primary)',
                                                    fontSize: '0.85rem',
                                                    fontWeight: '600',
                                                    cursor: 'pointer',
                                                    transition: 'all 0.2s',
                                                    display: 'inline-flex',
                                                    alignItems: 'center',
                                                    gap: '0.5rem'
                                                }}
                                            >
                                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                    <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3" />
                                                </svg>
                                                {t('documents.table.download')}
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DocumentsLibrary;
