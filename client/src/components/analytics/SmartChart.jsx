import React, { useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import {
    AreaChart, Area, BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
    XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import { MoreVertical, Download, Maximize2, MousePointer2, FileSpreadsheet, Clipboard, ImageDown, Pencil, Trash2 } from 'lucide-react';
import { toFiniteNumber } from '../../utils/numberCoercion';
import { useTheme } from '../../contexts/ThemeContext';
import './SmartChart.css';

// Chart colors resolve from the ACTIVE theme's tokens at render time —
// recharts SVG presentation attributes can't resolve CSS var(), so we read
// the computed values (hex fallbacks = the classic gold ramp). Card chrome
// is themed via SmartChart.css.
const readToken = (styles, name, fallback) => {
    const value = styles.getPropertyValue(name).trim();
    return value || fallback;
};

const resolveChartTheme = () => {
    const styles = getComputedStyle(document.documentElement);
    return {
        colors: [
            readToken(styles, '--primary', '#E0AA3E'),
            readToken(styles, '--accent-color', '#2CA58D'),
            readToken(styles, '--primary-light', '#F5C451'),
            readToken(styles, '--warning-color', '#F59E0B'),
            readToken(styles, '--primary-bright', '#FFD700'),
        ],
        primary: readToken(styles, '--primary', '#E0AA3E'),
        primaryRgb: readToken(styles, '--primary-rgb', '224, 170, 62'),
        grid: readToken(styles, '--border', '#333'),
        tick: readToken(styles, '--text-muted', '#888'),
        exportBg: readToken(styles, '--bg-card', '#1c1c1c'),
    };
};

const formatValue = (v) => {
    const n = toFiniteNumber(v);
    if (n === null) return v;
    return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

const formatTick = (v) => {
    const n = toFiniteNumber(v);
    if (n === null) return v;
    const abs = Math.abs(n);
    if (abs >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (abs >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
    return n.toLocaleString(undefined, { maximumFractionDigits: 2 });
};

const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload && payload.length) {
        return (
            <div style={{
                backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)',
                padding: '10px 14px', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.25)', minWidth: '120px',
            }}>
                <p style={{
                    fontWeight: '700', color: 'var(--text-primary)', fontSize: '0.7rem',
                    marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.03em', margin: '0 0 8px 0',
                }}>{label}</p>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    {payload.map((entry, index) => (
                        <div key={index} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <div style={{ width: '6px', height: '6px', borderRadius: '50%', backgroundColor: entry.color || entry.fill }} />
                                <span style={{ color: 'var(--text-secondary)', fontSize: '0.65rem', fontWeight: '500' }}>{entry.name}:</span>
                            </div>
                            <span style={{ fontWeight: '700', color: 'var(--primary)', fontSize: '0.65rem' }}>
                                {formatValue(entry.value)}
                            </span>
                        </div>
                    ))}
                </div>
            </div>
        );
    }
    return null;
};

const SmartChart = ({ title, type, data, xKey, dataKeys, onRename, onDelete }) => {
    const { t, i18n } = useTranslation();
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [showMenu, setShowMenu] = React.useState(false);
    const menuRef = useRef(null);
    const chartRef = useRef(null);
    const isRTL = i18n.dir() === 'rtl';
    const { mode, palette } = useTheme();
    // Re-resolve when a theme axis changes (ThemeContext writes the html
    // attributes synchronously before re-rendering, so styles are fresh).
    // eslint-disable-next-line react-hooks/exhaustive-deps
    const chartTheme = React.useMemo(() => resolveChartTheme(), [mode, palette]);
    const COLORS = chartTheme.colors;
    const GOLD = chartTheme.primary;

    useEffect(() => {
        const handleClickOutside = (e) => {
            if (menuRef.current && !menuRef.current.contains(e.target)) setShowMenu(false);
        };
        if (showMenu) document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, [showMenu]);

    const exportCSV = () => {
        if (!Array.isArray(data) || data.length === 0) return;
        const headers = Object.keys(data[0]);
        const csvRows = [
            headers.join(','),
            ...data.map(row => headers.map(h => {
                const val = row[h];
                return typeof val === 'string' && val.includes(',') ? `"${val}"` : val;
            }).join(',')),
        ];
        // UTF-8 BOM so Excel renders Arabic/special characters correctly.
        const BOM = '\uFEFF';
        const blob = new Blob([BOM + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${(title || 'chart').replace(/\s+/g, '_').toLowerCase()}.csv`;
        a.click();
        URL.revokeObjectURL(url);
    };

    const copyToClipboard = () => {
        if (!Array.isArray(data) || data.length === 0) return;
        const headers = Object.keys(data[0]);
        const lines = [
            headers.join('\t'),
            ...data.map(row => headers.map(h => row[h] ?? '').join('\t')),
        ];
        navigator.clipboard.writeText(lines.join('\n')).then(() => setShowMenu(false));
    };

    const exportImage = () => {
        const container = chartRef.current;
        if (!container) return;
        const svgEl = container.querySelector('svg');
        if (!svgEl) return;

        const clone = svgEl.cloneNode(true);
        const { width, height } = svgEl.getBoundingClientRect();
        clone.setAttribute('width', width);
        clone.setAttribute('height', height);

        const bgRect = document.createElementNS('http://www.w3.org/2000/svg', 'rect');
        bgRect.setAttribute('width', '100%');
        bgRect.setAttribute('height', '100%');
        bgRect.setAttribute('fill', chartTheme.exportBg);
        clone.insertBefore(bgRect, clone.firstChild);

        const serializer = new XMLSerializer();
        const svgString = serializer.serializeToString(clone);
        const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
        const url = URL.createObjectURL(svgBlob);

        const img = new Image();
        img.onload = () => {
            const canvas = document.createElement('canvas');
            const scale = 2;
            canvas.width = width * scale;
            canvas.height = height * scale;
            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);
            ctx.drawImage(img, 0, 0, width, height);
            canvas.toBlob((blob) => {
                const a = document.createElement('a');
                a.href = URL.createObjectURL(blob);
                a.download = `${(title || 'chart').replace(/\s+/g, '_').toLowerCase()}.png`;
                a.click();
                URL.revokeObjectURL(a.href);
            }, 'image/png');
            URL.revokeObjectURL(url);
        };
        img.src = url;
    };

    const renderAxisTick = (isEnlarged) => (props) => {
        const { x, y, payload } = props;
        const val = payload.value.toString();
        const displayVal = val.length > 12 ? (isEnlarged ? val : val.substring(0, 10) + '...') : val;
        return (
            <g transform={`translate(${x},${y})`}>
                <text
                    x={0} y={0} dy={16}
                    textAnchor={data.length > 5 ? (isRTL ? 'start' : 'end') : 'middle'}
                    fill={chartTheme.tick}
                    fontSize={isEnlarged ? 12 : 10}
                    transform={data.length > 5 ? (isRTL ? 'rotate(35)' : 'rotate(-35)') : ''}
                >
                    {displayVal}
                </text>
            </g>
        );
    };

    const renderChart = (isEnlarged = false) => {
        const isValidData = Array.isArray(data) && data.length > 0;
        if (!isValidData) {
            return (
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', opacity: 0.4 }}>
                    <MousePointer2 size={isEnlarged ? 64 : 32} />
                    <span style={{
                        fontSize: isEnlarged ? '0.75rem' : '0.625rem', marginTop: '8px', fontWeight: '700',
                        textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--text-secondary)',
                    }}>
                        {data && !Array.isArray(data) ? t('dashboardsPage.chart.formatMismatch') : t('dashboardsPage.chart.noData')}
                    </span>
                </div>
            );
        }

        switch (type) {
            case 'area':
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart data={data} margin={{ top: 10, right: 10, left: isEnlarged ? 20 : -10, bottom: isEnlarged ? 40 : 20 }}>
                            <defs>
                                <linearGradient id={`grad-${(title || 'c').replace(/\s+/g, '-')}-${isEnlarged}`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                                    <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} opacity={0.3} />
                            <XAxis dataKey={xKey} hide={!isEnlarged && data.length > 20} axisLine={false} tickLine={false} tick={renderAxisTick(isEnlarged)} interval={0} reversed={isRTL} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: chartTheme.tick, fontSize: isEnlarged ? 12 : 10 }} tickFormatter={formatTick} />
                            <Tooltip content={<CustomTooltip />} />
                            {dataKeys.map((key) => (
                                <Area key={key} type="monotone" dataKey={key} stroke={GOLD} strokeWidth={isEnlarged ? 4 : 3} fillOpacity={1} fill={`url(#grad-${(title || 'c').replace(/\s+/g, '-')}-${isEnlarged})`} animationDuration={1500} />
                            ))}
                        </AreaChart>
                    </ResponsiveContainer>
                );
            case 'line':
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={data} margin={{ top: 10, right: 10, left: isEnlarged ? 20 : -10, bottom: isEnlarged ? 40 : 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} opacity={0.3} />
                            <XAxis dataKey={xKey} hide={!isEnlarged && data.length > 20} axisLine={false} tickLine={false} tick={renderAxisTick(isEnlarged)} interval={0} reversed={isRTL} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: chartTheme.tick, fontSize: isEnlarged ? 12 : 10 }} tickFormatter={formatTick} />
                            <Tooltip content={<CustomTooltip />} />
                            {dataKeys.map((key, index) => (
                                <Line key={key} type="monotone" dataKey={key} stroke={COLORS[index % COLORS.length]} strokeWidth={isEnlarged ? 3 : 2} dot={false} animationDuration={1500} />
                            ))}
                        </LineChart>
                    </ResponsiveContainer>
                );
            case 'pie':
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie data={data} cx="50%" cy="50%" innerRadius={isEnlarged ? '65%' : '55%'} outerRadius={isEnlarged ? '85%' : '80%'} paddingAngle={isEnlarged ? 6 : 4} dataKey={dataKeys[0]} animationDuration={1000}>
                                {data.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                                ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend verticalAlign="bottom" align="center" iconType="circle" wrapperStyle={{ paddingTop: isEnlarged ? '40px' : '20px', fontSize: isEnlarged ? '14px' : '10px' }} />
                        </PieChart>
                    </ResponsiveContainer>
                );
            case 'table':
                return (
                    <div className="table-visualization-container">
                        <table className="viz-table">
                            <thead>
                                <tr>
                                    <th>{xKey}</th>
                                    {dataKeys.map(key => <th key={key}>{key}</th>)}
                                </tr>
                            </thead>
                            <tbody>
                                {data.map((row, idx) => (
                                    <tr key={idx}>
                                        <td style={{ fontWeight: 700, color: 'var(--text-main)' }}>{row[xKey]}</td>
                                        {dataKeys.map(key => <td key={key}>{row[key]}</td>)}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                );
            case 'bar':
            default:
                return (
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={data} margin={{ top: 10, right: 10, left: isEnlarged ? 20 : -10, bottom: isEnlarged ? 40 : 20 }}>
                            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={chartTheme.grid} opacity={0.3} />
                            <XAxis dataKey={xKey} hide={!isEnlarged && data.length > 20} axisLine={false} tickLine={false} tick={renderAxisTick(isEnlarged)} interval={0} reversed={isRTL} />
                            <YAxis axisLine={false} tickLine={false} tick={{ fill: chartTheme.tick, fontSize: isEnlarged ? 12 : 10 }} tickFormatter={formatTick} />
                            <Tooltip content={<CustomTooltip />} cursor={{ fill: `rgba(${chartTheme.primaryRgb}, 0.05)` }} />
                            {dataKeys.map((key, index) => (
                                <Bar key={key} dataKey={key} fill={COLORS[index % COLORS.length]} radius={[isEnlarged ? 8 : 4, isEnlarged ? 8 : 4, 0, 0]} maxBarSize={isEnlarged ? 60 : 40} animationDuration={1500} />
                            ))}
                        </BarChart>
                    </ResponsiveContainer>
                );
        }
    };

    return (
        <>
            <div className="smart-chart-card">
                <div className="chart-header">
                    <div className="chart-title-group">
                        <span className="chart-type-tag">{t('dashboardsPage.chart.typeTag', { type })}</span>
                        <h3 className="chart-main-title">{title}</h3>
                    </div>
                    <div className="chart-actions-hud">
                        <button className="chart-action-btn" title={t('dashboardsPage.chart.downloadImage')} onClick={exportImage}><Download size={14} /></button>
                        <button className="chart-action-btn" title={t('dashboardsPage.chart.maximize')} onClick={() => setIsFullscreen(true)}><Maximize2 size={14} /></button>
                        <div style={{ position: 'relative' }} ref={menuRef}>
                            <button className="chart-action-btn" onClick={() => setShowMenu(!showMenu)}><MoreVertical size={14} /></button>
                            {showMenu && (
                                <div className="chart-kebab-menu">
                                    <button onClick={() => { exportImage(); setShowMenu(false); }}><ImageDown size={13} /> {t('dashboardsPage.chart.exportImage')}</button>
                                    <button onClick={() => { exportCSV(); setShowMenu(false); }}><FileSpreadsheet size={13} /> {t('dashboardsPage.chart.exportCsv')}</button>
                                    <button onClick={copyToClipboard}><Clipboard size={13} /> {t('dashboardsPage.chart.copyClipboard')}</button>
                                    {(onRename || onDelete) && <div className="chart-kebab-divider" />}
                                    {onRename && (
                                        <button onClick={() => { setShowMenu(false); onRename(); }}><Pencil size={13} /> {t('dashboardsPage.chart.rename')}</button>
                                    )}
                                    {onDelete && (
                                        <button className="chart-kebab-destructive" onClick={() => { setShowMenu(false); onDelete(); }}><Trash2 size={13} /> {t('dashboardsPage.chart.delete')}</button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                <div className="chart-body-canvas" ref={chartRef}>
                    {renderChart()}
                </div>
            </div>

            {isFullscreen && (
                <div className="chart-fullscreen-overlay" onClick={() => setIsFullscreen(false)}>
                    <div className="fullscreen-modal-content" onClick={e => e.stopPropagation()}>
                        <button className="btn-close-fullscreen" onClick={() => setIsFullscreen(false)}>
                            <Maximize2 size={24} style={{ transform: 'rotate(180deg)' }} />
                        </button>
                        <div className="chart-header" style={{ marginBottom: '3rem' }}>
                            <div className="chart-title-group">
                                <span className="chart-type-tag" style={{ fontSize: '0.9rem' }}>{t('dashboardsPage.chart.typeTag', { type })}</span>
                                <h2 className="chart-main-title" style={{ fontSize: '2.5rem', marginTop: '0.5rem' }}>{title}</h2>
                            </div>
                        </div>
                        <div className="chart-body-canvas">
                            {renderChart(true)}
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SmartChart;
