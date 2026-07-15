import React, { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import appService from '../services/appService';
import { MMSelect } from '../sdk';

/**
 * ReportsExplorer — generic, config-driven report runner (pure DB, no AI).
 *
 * Register your application's reports in `availableReports` below; the matching
 * server-side handler goes in server/src/reports/registry.js (kept in sync by id).
 * Each report declares its parameters; the form renders automatically and
 * `executeReport` calls GET /api/app/reports/:reportId via appService.runReport.
 *
 * Report definition shape:
 *   {
 *     id: 'documents_by_type',
 *     name: 'Documents by Type',        // or nameKey: 'i18n.key'
 *     description: '...',               // or descriptionKey: 'i18n.key'
 *     parameters: [
 *       { name: 'startDate', label: 'Start Date', type: 'date', required: true },
 *       { name: 'period', label: 'Period', type: 'select', options: ['day','week','month'], required: true },
 *     ],
 *   }
 *
 * A full credit-control reference (13 reports) lives in server/src/examples/reports/.
 */
const availableReports = [
    {
        id: 'documents_by_type',
        nameKey: 'reportsExplorer.examples.documentsByType.name',
        descriptionKey: 'reportsExplorer.examples.documentsByType.description',
        parameters: [],
    },
];

const HISTORY_KEY = 'reportsExplorer_history';
const HISTORY_LIMIT = 20;

const ReportsExplorer = () => {
    const { t, i18n } = useTranslation();

    const [selectedReport, setSelectedReport] = useState(() => localStorage.getItem('reportsExplorer_selectedReport') || '');
    const [parameters, setParameters] = useState(() => {
        const saved = localStorage.getItem('reportsExplorer_parameters');
        return saved ? JSON.parse(saved) : {};
    });
    const [reportData, setReportData] = useState(() => {
        const saved = localStorage.getItem('reportsExplorer_reportData');
        return saved ? JSON.parse(saved) : null;
    });
    const [reportHistory, setReportHistory] = useState(() => {
        const saved = localStorage.getItem(HISTORY_KEY);
        return saved ? JSON.parse(saved) : [];
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [viewMode, setViewMode] = useState('summary'); // 'summary' or 'details'

    // Persist selections + history
    useEffect(() => { localStorage.setItem('reportsExplorer_selectedReport', selectedReport); }, [selectedReport]);
    useEffect(() => { localStorage.setItem('reportsExplorer_parameters', JSON.stringify(parameters)); }, [parameters]);
    useEffect(() => {
        if (reportData) localStorage.setItem('reportsExplorer_reportData', JSON.stringify(reportData));
        else localStorage.removeItem('reportsExplorer_reportData');
    }, [reportData]);
    useEffect(() => {
        try { localStorage.setItem(HISTORY_KEY, JSON.stringify(reportHistory)); } catch (_) { /* quota — skip */ }
    }, [reportHistory]);

    const getReportName = (report) => (report?.nameKey ? t(report.nameKey) : report?.name) || '';
    const getReportDescription = (report) => (report?.descriptionKey ? t(report.descriptionKey) : report?.description) || '';

    const handleReportChange = (reportId) => {
        setSelectedReport(reportId);
        setParameters({});
        setReportData(null);
        setError(null);
    };

    const handleParameterChange = (paramName, value) => {
        setParameters(prev => ({ ...prev, [paramName]: value }));
    };

    // When period === 'day', the report is single-day: collapse the date range.
    const isDayPeriod = (report) =>
        parameters.period === 'day' &&
        report?.parameters?.some(p => p.name === 'period') &&
        report?.parameters?.some(p => p.name === 'startDate');

    const executeReport = async () => {
        const report = availableReports.find(r => r.id === selectedReport);
        if (!report) return;

        const requestParams = { ...parameters };
        // Day-period: end = start.
        if (isDayPeriod(report) && requestParams.startDate) {
            requestParams.endDate = requestParams.startDate;
        }

        const missingParams = report.parameters
            .filter(p => p.required && !requestParams[p.name])
            .map(p => p.label);
        if (missingParams.length > 0) {
            setError(`${t('reportsExplorer.missingFields')}: ${missingParams.join(', ')}`);
            return;
        }

        setLoading(true);
        setError(null);
        try {
            const res = await appService.runReport(report.id, requestParams);
            // Normalize SDK envelope ({ data: {...} }) or a raw payload.
            const normalized = res?.data && (res.data.data || res.data.columns) ? res.data : res;
            setReportData(normalized);
            setViewMode('summary');

            // Push to history (last 20).
            const entry = {
                id: `${Date.now()}-${Math.round(Math.random() * 1e6)}`,
                reportId: report.id,
                reportName: getReportName(report),
                executedAt: new Date().toISOString(),
                parameters: requestParams,
                rowCount: Array.isArray(normalized?.data) ? normalized.data.length : 0,
                data: normalized?.data || [],
                details: normalized?.details || null,
                columns: normalized?.columns || null,
            };
            setReportHistory(prev => [entry, ...prev].slice(0, HISTORY_LIMIT));
        } catch (err) {
            console.error('Error executing report:', err);
            setError(err.message || t('reportsExplorer.executeFailed'));
        } finally {
            setLoading(false);
        }
    };

    const clearHistory = () => setReportHistory([]);

    const downloadHistoryEntry = (entry) => {
        const csv = convertToCSV(entry.data);
        downloadCSV(csv, `${entry.reportId}_${new Date(entry.executedAt).toISOString().split('T')[0]}.csv`);
    };

    const getDetailsColumns = () => {
        if (!reportData.details || reportData.details.length === 0) return [];
        return Object.keys(reportData.details[0]).filter(key => !key.toLowerCase().includes('id'));
    };

    const formatColumnHeader = (column) =>
        column.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').trim().split(' ')
            .map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');

    const formatCellValue = (value, columnName) => {
        if (value === null || value === undefined) return 'N/A';
        const colLower = columnName.toLowerCase();

        if (colLower.includes('date') || colLower.includes('timestamp')) {
            const date = new Date(value);
            if (!isNaN(date)) return date.toLocaleDateString(i18n.language, { year: 'numeric', month: 'short', day: 'numeric' });
        }
        if (colLower.includes('amount') || colLower.includes('value') || colLower.includes('revenue') || colLower.includes('total')) {
            return value ? Number(value).toLocaleString(i18n.language) : 'N/A';
        }
        if (colLower.includes('rate') || colLower.includes('percent')) {
            return `${Number(value).toFixed(1)}%`;
        }
        if (colLower.includes('status')) {
            return (
                <span style={{
                    padding: '0.25rem 0.5rem', borderRadius: '4px', backgroundColor: 'var(--bg-hover)',
                    color: 'var(--text-primary)', fontSize: '0.85rem', fontWeight: '600', whiteSpace: 'nowrap',
                }}>
                    {String(value).replace(/_/g, ' ')}
                </span>
            );
        }
        return String(value);
    };

    const renderTable = () => {
        if (!reportData || !reportData.data || reportData.data.length === 0) {
            return <div style={{ padding: '3rem', textAlign: 'center', color: 'var(--text-secondary)' }}>{t('reportsExplorer.noData')}</div>;
        }

        const hasDetails = reportData.details && reportData.details.length > 0;
        const dataToDisplay = viewMode === 'details' && hasDetails ? reportData.details : reportData.data;
        const columns = viewMode === 'details' && hasDetails ? getDetailsColumns() : (reportData.columns || Object.keys(reportData.data[0]));

        return (
            <div>
                {hasDetails && (
                    <div style={{ marginBottom: '1rem', display: 'flex', gap: '0.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '0.5rem' }}>
                        {['summary', 'details'].map(mode => (
                            <button
                                key={mode}
                                onClick={() => setViewMode(mode)}
                                style={{
                                    padding: '0.5rem 1rem',
                                    backgroundColor: viewMode === mode ? 'var(--primary)' : 'transparent',
                                    color: viewMode === mode ? 'var(--on-primary)' : 'var(--text-primary)',
                                    border: '1px solid', borderColor: viewMode === mode ? 'var(--primary)' : 'var(--border)',
                                    borderRadius: '4px', cursor: 'pointer', fontWeight: '600', fontSize: '0.9rem',
                                }}
                            >
                                {mode === 'summary' ? t('reportsExplorer.summaryView') : t('reportsExplorer.detailedView')}
                                {' '}({mode === 'summary' ? reportData.data.length : reportData.details.length})
                            </button>
                        ))}
                    </div>
                )}

                <div style={{ overflowX: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead style={{ backgroundColor: 'var(--bg-hover)', borderBottom: '2px solid var(--border)' }}>
                            <tr>
                                {columns.map((col, idx) => (
                                    <th key={idx} style={{ padding: '1rem 1.5rem', textAlign: 'left', fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-primary)', textTransform: 'capitalize' }}>
                                        {formatColumnHeader(col)}
                                    </th>
                                ))}
                            </tr>
                        </thead>
                        <tbody>
                            {dataToDisplay.map((row, rowIdx) => (
                                <tr
                                    key={rowIdx}
                                    style={{ borderBottom: '1px solid var(--border)', transition: 'background-color 0.2s', backgroundColor: 'transparent' }}
                                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = getComputedStyle(document.documentElement).getPropertyValue('--bg-hover')}
                                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    {columns.map((col, colIdx) => (
                                        <td key={colIdx} style={{ padding: '1rem 1.5rem', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                            {formatCellValue(row[col], col)}
                                        </td>
                                    ))}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        );
    };

    const currentReport = availableReports.find(r => r.id === selectedReport);
    const dayPeriodActive = isDayPeriod(currentReport);

    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            {/* Header */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                    <h2 style={{ fontSize: '1.5rem', color: 'var(--text-primary)', margin: '0 0 0.5rem 0', fontWeight: '600' }}>{t('reportsExplorer.title')}</h2>
                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.95rem' }}>{t('reportsExplorer.subtitle')}</p>
                </div>
            </div>

            {availableReports.length === 0 ? (
                <div style={{ padding: '3rem', textAlign: 'center', backgroundColor: 'var(--bg-surface)', borderRadius: '8px', border: '1px dashed var(--border)', color: 'var(--text-secondary)' }}>
                    <span style={{ fontSize: '2.5rem' }}>📊</span>
                    <p style={{ marginTop: '1rem', fontSize: '0.95rem' }}>{t('reportsExplorer.noReports')}</p>
                </div>
            ) : (
                <>
                    {/* Report Selection */}
                    <div className="card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', border: '1px solid var(--border)', boxShadow: 'none' }}>
                        <h3 style={{ margin: '0 0 1rem 0', color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: '600' }}>{t('reportsExplorer.selectReport')}</h3>
                        <MMSelect
                            value={selectedReport}
                            onChange={handleReportChange}
                            options={[
                                { value: '', label: t('reportsExplorer.chooseReport') },
                                ...availableReports.map(report => ({ value: report.id, label: getReportName(report) })),
                            ]}
                            placeholder={t('reportsExplorer.chooseReport')}
                        />
                        {currentReport && (
                            <p style={{ margin: '1rem 0 0 0', padding: '1rem', backgroundColor: 'var(--bg-hover)', borderLeft: '3px solid var(--primary)', borderRadius: '4px', color: 'var(--text-primary)', fontSize: '0.9rem' }}>
                                {getReportDescription(currentReport)}
                            </p>
                        )}
                    </div>

                    {/* Parameters Form */}
                    {currentReport && (
                        <div className="card" style={{ padding: '1.5rem', backgroundColor: 'var(--bg-surface)', borderRadius: '4px', border: '1px solid var(--border)', boxShadow: 'none' }}>
                            <h3 style={{ margin: '0 0 1.5rem 0', color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: '600' }}>{t('reportsExplorer.parameters')}</h3>
                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1.5rem' }}>
                                {currentReport.parameters.map(param => {
                                    // Day-period: hide endDate, relabel startDate → "Date".
                                    if (dayPeriodActive && param.name === 'endDate') return null;
                                    const label = (dayPeriodActive && param.name === 'startDate') ? t('reportsExplorer.dateLabel') : param.label;
                                    return (
                                        <div key={param.name}>
                                            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem', fontWeight: '500' }}>
                                                {label} {param.required && <span style={{ color: 'var(--danger-color)' }}>*</span>}
                                            </label>
                                            {param.type === 'select' ? (
                                                <MMSelect
                                                    value={parameters[param.name] || ''}
                                                    onChange={(value) => handleParameterChange(param.name, value)}
                                                    options={[
                                                        { value: '', label: `-- ${param.label} --` },
                                                        ...param.options.map(opt => ({ value: opt, label: opt.charAt(0).toUpperCase() + opt.slice(1) })),
                                                    ]}
                                                />
                                            ) : (
                                                <input
                                                    type={param.type}
                                                    value={parameters[param.name] || ''}
                                                    onChange={(e) => handleParameterChange(param.name, e.target.value)}
                                                    placeholder={param.placeholder}
                                                    style={{ width: '100%', padding: '0.75rem 1rem', borderRadius: '4px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-surface)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.9rem', boxSizing: 'border-box', colorScheme: document.documentElement.getAttribute('data-theme') || 'dark' }}
                                                />
                                            )}
                                        </div>
                                    );
                                })}
                            </div>

                            {error && (
                                <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'var(--bg-hover)', border: '1px solid var(--danger-color)', borderRadius: '8px', color: 'var(--danger-color)', fontSize: '0.9rem' }}>{error}</div>
                            )}

                            <button
                                onClick={executeReport}
                                disabled={loading}
                                className="btn btn-primary"
                                style={{ marginTop: '1.5rem', padding: '0.875rem 2rem', fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem', opacity: loading ? 0.7 : 1, backgroundColor: 'var(--primary)', color: 'var(--on-primary)', border: 'none', fontWeight: '600' }}
                            >
                                {loading ? (<><div className="spinner" style={{ width: '16px', height: '16px', borderWidth: '2px' }}></div>{t('reportsExplorer.executing')}</>) : (<>{t('reportsExplorer.execute')}</>)}
                            </button>
                        </div>
                    )}

                    {/* Results Table */}
                    {reportData && (
                        <div className="card" style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '4px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <div>
                                    <h3 style={{ margin: '0 0 0.25rem 0', color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: '600' }}>{t('reportsExplorer.results')}</h3>
                                    <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '0.85rem' }}>{reportData.data?.length || 0} {t('reportsExplorer.recordsFound')}</p>
                                </div>
                                <button
                                    onClick={() => {
                                        const hasDetails = reportData.details && reportData.details.length > 0;
                                        const dataToExport = viewMode === 'details' && hasDetails ? reportData.details : reportData.data;
                                        downloadCSV(convertToCSV(dataToExport), `${selectedReport}_${viewMode}_${new Date().toISOString().split('T')[0]}.csv`);
                                    }}
                                    className="btn btn-secondary"
                                    style={{ padding: '0.5rem 1rem', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                >
                                    {t('reportsExplorer.exportCsv')}
                                </button>
                            </div>
                            {renderTable()}
                        </div>
                    )}

                    {/* Recently Generated (history) */}
                    <div className="card" style={{ backgroundColor: 'var(--bg-surface)', borderRadius: '4px', border: '1px solid var(--border)', overflow: 'hidden' }}>
                        <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <h3 style={{ margin: 0, color: 'var(--text-primary)', fontSize: '1.1rem', fontWeight: '600' }}>{t('reportsExplorer.recentlyGenerated')}</h3>
                            {reportHistory.length > 0 && (
                                <button onClick={clearHistory} style={{ padding: '0.4rem 0.85rem', fontSize: '0.8rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
                                    {t('reportsExplorer.clearHistory')}
                                </button>
                            )}
                        </div>
                        {reportHistory.length === 0 ? (
                            <div style={{ padding: '2rem', textAlign: 'center', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{t('reportsExplorer.noHistory')}</div>
                        ) : (
                            <div style={{ overflowX: 'auto' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                    <thead style={{ backgroundColor: 'var(--bg-hover)', borderBottom: '2px solid var(--border)' }}>
                                        <tr>
                                            <th style={{ padding: '0.85rem 1.5rem', textAlign: 'start', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('reportsExplorer.historyColumns.reportName')}</th>
                                            <th style={{ padding: '0.85rem 1.5rem', textAlign: 'start', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('reportsExplorer.historyColumns.date')}</th>
                                            <th style={{ padding: '0.85rem 1.5rem', textAlign: 'start', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('reportsExplorer.historyColumns.rows')}</th>
                                            <th style={{ padding: '0.85rem 1.5rem', textAlign: 'end', fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-secondary)', textTransform: 'uppercase' }}>{t('reportsExplorer.historyColumns.action')}</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportHistory.map(entry => (
                                            <tr key={entry.id} style={{ borderBottom: '1px solid var(--border)' }}>
                                                <td style={{ padding: '0.85rem 1.5rem', color: 'var(--text-primary)', fontSize: '0.9rem' }}>{entry.reportName}</td>
                                                <td style={{ padding: '0.85rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{new Date(entry.executedAt).toLocaleString(i18n.language)}</td>
                                                <td style={{ padding: '0.85rem 1.5rem', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>{entry.rowCount}</td>
                                                <td style={{ padding: '0.85rem 1.5rem', textAlign: 'end' }}>
                                                    <button onClick={() => downloadHistoryEntry(entry)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--primary)', fontSize: '0.85rem', fontWeight: 600 }}>
                                                        {t('reportsExplorer.download')}
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

// Convert rows to RFC-4180 CSV (escapes quotes, commas, and newlines).
const convertToCSV = (data) => {
    if (!data || data.length === 0) return '';
    const headers = Object.keys(data[0]);
    const escape = (value) => {
        const s = value === null || value === undefined ? '' : String(value);
        return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    return [
        headers.map(escape).join(','),
        ...data.map(row => headers.map(h => escape(row[h])).join(',')),
    ].join('\r\n');
};

// Download a CSV string with a UTF-8 BOM so Excel renders Arabic/special characters.
const downloadCSV = (csvContent, filename) => {
    const blob = new Blob(['\uFEFF' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
};

export default ReportsExplorer;
