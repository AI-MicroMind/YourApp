import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './LanguageSwitcher';
import {
    Settings, LogOut, Sun, Moon, Search,
    ChevronRight, ChevronDown
} from 'lucide-react';
import { navigation, flattenNavItems } from '../config/navigation';
import './Sidebar.css';
import { branding } from '../config/branding';
import { useTheme } from '../contexts/ThemeContext';

const Sidebar = () => {
    const { t } = useTranslation();
    const navigate = useNavigate();
    const location = useLocation();
    const [searchQuery, setSearchQuery] = useState('');
    const [isSearchOpen, setIsSearchOpen] = useState(false);

    // Collapsible section expansion state, seeded from the nav config
    const [openSections, setOpenSections] = useState(() => {
        const state = {};
        navigation.sections.forEach((section) => {
            if (section.collapsible) state[section.id] = section.defaultOpen !== false;
        });
        return state;
    });

    const toggleSection = (sectionId) => {
        setOpenSections((prev) => ({ ...prev, [sectionId]: !prev[sectionId] }));
    };

    // Day/night flip within the active palette (theme state lives in ThemeContext)
    const { mode, toggleMode } = useTheme();

    // User data - initialized from localStorage
    const [userData] = useState(() => {
        const userStr = localStorage.getItem('user');
        if (userStr) {
            try {
                const user = JSON.parse(userStr);
                return {
                    name: user.displayName || user.name || 'User',
                    role: user.role || 'Admin'
                };
            } catch (error) {
                console.error('Failed to load user data:', error);
            }
        }
        return {
            name: 'User',
            role: 'Admin'
        };
    });

    // Keyboard shortcut for search (Cmd/Ctrl+K)
    useEffect(() => {
        const handleKeyDown = (e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
                e.preventDefault();
                setIsSearchOpen(true);
                document.getElementById('sidebar-search')?.focus();
            }
        };

        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, []);

    const handleLogout = () => {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        navigate('/login');
    };

    const isActive = (path) => {
        return location.pathname.startsWith(path);
    };

    // All searchable items (derived from the nav config + settings)
    const allSearchableItems = [
        ...flattenNavItems().map((item) => ({
            id: item.id,
            label: t(item.labelKey, item.defaultLabel),
            path: item.path,
            icon: item.icon,
            keywords: item.keywords || [],
        })),
        { id: 'settings', label: t('nav.settings', 'Settings'), path: '/settings', icon: Settings, keywords: ['settings', 'preferences', 'config'] },
    ];

    // Search filtering
    const filteredItems = searchQuery.length > 0
        ? allSearchableItems.filter(item => {
            const searchLower = searchQuery.toLowerCase();
            const labelMatch = item.label.toLowerCase().includes(searchLower);
            const keywordMatch = item.keywords.some(kw => kw.includes(searchLower));
            return labelMatch || keywordMatch;
        })
        : [];

    const handleNavigation = (path) => {
        navigate(path);
        setSearchQuery('');
        setIsSearchOpen(false);
    };

    return (
        <aside className="sidebar">
            {/* Header */}
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <img src={branding.logoPath} alt={branding.appName} style={{ width: '40px', height: '40px', objectFit: 'contain' }} />
                </div>
                <div className="sidebar-branding">
                    <div className="brand-name">{branding.appName}</div>
                    <div className="product-name">{branding.tagline}</div>
                </div>
            </div>

            {/* Command Bar Search */}
            <div className="sidebar-search-container">
                <div className="sidebar-search-wrapper">
                    <Search className="search-icon" size={16} />
                    <input
                        id="sidebar-search"
                        type="text"
                        className="sidebar-search-input"
                        placeholder="Jump to... (Ctrl+K)"
                        value={searchQuery}
                        onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsSearchOpen(e.target.value.length > 0);
                        }}
                        onFocus={() => searchQuery.length > 0 && setIsSearchOpen(true)}
                    />
                </div>

                {/* Search Dropdown */}
                {isSearchOpen && filteredItems.length > 0 && (
                    <div className="search-dropdown">
                        {filteredItems.map(item => (
                            <button
                                key={item.id}
                                className="search-result-item"
                                onClick={() => handleNavigation(item.path)}
                            >
                                <item.icon size={16} />
                                <span>{item.label}</span>
                            </button>
                        ))}
                    </div>
                )}
            </div>

            {/* Navigation — rendered from config/navigation.js */}
            <nav className="sidebar-nav">
                {/* Top-level items (e.g. Home / Dashboard) */}
                {navigation.primary.map((item) => {
                    const Icon = item.icon;
                    return (
                        <button
                            key={item.id}
                            className={`nav-item ${isActive(item.path) && (item.path !== '/' || location.pathname === '/') ? 'active' : ''}`}
                            onClick={() => handleNavigation(item.path)}
                        >
                            <Icon size={18} className="nav-icon" />
                            <span className="nav-label">{t(item.labelKey, item.defaultLabel)}</span>
                        </button>
                    );
                })}

                {/* Sections */}
                {navigation.sections.map((section) => {
                    const SectionIcon = section.icon;
                    const isOpen = section.collapsible ? openSections[section.id] : true;
                    return (
                        <div className="nav-section" key={section.id}>
                            <div className="section-label">{t(section.labelKey, section.defaultLabel)}</div>

                            {section.collapsible ? (
                                <>
                                    <button
                                        className="nav-item nav-item-parent"
                                        onClick={() => toggleSection(section.id)}
                                    >
                                        {SectionIcon && <SectionIcon size={18} className="nav-icon" />}
                                        <span className="nav-label">{t(section.labelKey, section.defaultLabel)}</span>
                                        {isOpen ? <ChevronDown size={16} className="chevron" /> : <ChevronRight size={16} className="chevron" />}
                                    </button>
                                    {isOpen && (
                                        <div className="nav-sub-items">
                                            {section.items.map((item) => {
                                                const Icon = item.icon;
                                                return (
                                                    <button
                                                        key={item.id}
                                                        className={`nav-item nav-sub-item ${isActive(item.path) ? 'active' : ''}`}
                                                        onClick={() => handleNavigation(item.path)}
                                                    >
                                                        <Icon size={16} className="nav-icon" />
                                                        <span className="nav-label">{t(item.labelKey, item.defaultLabel)}</span>
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    )}
                                </>
                            ) : (
                                section.items.map((item) => {
                                    const Icon = item.icon;
                                    return (
                                        <button
                                            key={item.id}
                                            className={`nav-item ${isActive(item.path) ? 'active' : ''}`}
                                            onClick={() => handleNavigation(item.path)}
                                        >
                                            <Icon size={18} className="nav-icon" />
                                            <span className="nav-label">{t(item.labelKey, item.defaultLabel)}</span>
                                        </button>
                                    );
                                })
                            )}
                        </div>
                    );
                })}
            </nav>

            {/* Footer */}
            <div className="sidebar-footer">
                <div className="footer-links" style={{ padding: '8px 12px', borderBottom: 'none' }}>
                    <LanguageSwitcher />
                </div>
                {/* System Links — from config/navigation.js */}
                <div className="footer-links">
                    {navigation.footer.map((item) => {
                        const Icon = item.icon;
                        return (
                            <button key={item.id} className="footer-link" onClick={() => handleNavigation(item.path)}>
                                <Icon size={16} />
                                <span>{t(item.labelKey, item.defaultLabel)}</span>
                            </button>
                        );
                    })}
                </div>

                {/* User Plate */}
                <div className="user-plate">
                    <div className="user-info">
                        <div className="user-avatar">
                            {userData.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="user-details">
                            <div className="user-name">{userData.name}</div>
                            <div className="user-role">{userData.role}</div>
                        </div>
                    </div>

                    {/* Control Cluster */}
                    <div className="control-cluster">
                        <button
                            className="control-btn"
                            onClick={toggleMode}
                            title="Toggle theme"
                        >
                            {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                        </button>
                        <button
                            className="control-btn"
                            onClick={() => navigate('/settings')}
                            title="Settings"
                        >
                            <Settings size={16} />
                        </button>
                        <button
                            className="control-btn"
                            onClick={handleLogout}
                            title="Logout"
                        >
                            <LogOut size={16} />
                        </button>
                    </div>
                </div>
            </div>
        </aside>
    );
};

export default Sidebar;
