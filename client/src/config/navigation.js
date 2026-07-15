/**
 * ───────────────────────────────────────────────────────────────────────────
 *  CORE NAVIGATION CONFIG — single source of truth for the sidebar.
 * ───────────────────────────────────────────────────────────────────────────
 *
 *  ⚠️  DO NOT REMOVE items marked `core: true`. These sections ("My Co-Pilots",
 *      the Analytics group: Dashboards / Report Bot / Reports Explorer, plus
 *      Documents, Documentation, Campus) are permanent parts of every app built
 *      on this template. Removing them breaks `npm run verify` (which checks
 *      every id in CORE_NAV_IDS is still present here) and the platform UX.
 *
 *  ✅  To ADD your own app pages: append items (with `core: false`) to a section's
 *      `items` array, add the matching route in App.jsx, and add translation keys
 *      to all 5 locale files. To create a new section, push to `sections`.
 *
 *  The Sidebar (components/Sidebar.jsx) renders entirely from this file.
 */
import {
    Home, Users, FolderOpen, BarChart2, BarChart3, Bot, FileText,
    HelpCircle, GraduationCap, Settings
} from 'lucide-react';

export const navigation = {
    // Top-level item (above the sections)
    primary: [
        { id: 'home', labelKey: 'nav.dashboard', defaultLabel: 'Dashboard', path: '/', icon: Home, core: true, keywords: ['home', 'dashboard'] },
    ],

    // Grouped sections rendered in order
    sections: [
        {
            id: 'automation',
            labelKey: 'nav.automation',
            defaultLabel: 'Automation',
            core: true,
            items: [
                { id: 'copilots', labelKey: 'nav.copilots', defaultLabel: 'Co-Pilots', path: '/copilots', icon: Users, core: true, keywords: ['copilots', 'ai', 'assistants', 'chat'] },
                { id: 'documents', labelKey: 'nav.documents', defaultLabel: 'Documents', path: '/documents', icon: FolderOpen, core: true, keywords: ['documents', 'files', 'library', 'archive'] },
            ],
        },
        {
            id: 'analytics',
            labelKey: 'nav.analytics',
            defaultLabel: 'Analytics',
            icon: BarChart2,
            core: true,
            collapsible: true,
            defaultOpen: true,
            items: [
                { id: 'dashboards', labelKey: 'nav.dashboards', defaultLabel: 'Dashboards', path: '/analytics/dashboards', icon: BarChart3, core: true, keywords: ['dashboards', 'analytics', 'charts', 'sql'] },
                { id: 'report-bot', labelKey: 'nav.reportBot', defaultLabel: 'Report Bot', path: '/report-bot', icon: Bot, core: true, keywords: ['report', 'bot', 'ai', 'generate'] },
                { id: 'reports-explorer', labelKey: 'nav.reportsExplorer', defaultLabel: 'Reports Explorer', path: '/reports', icon: FileText, core: true, keywords: ['reports', 'explorer', 'view'] },
            ],
        },
    ],

    // Footer system links
    footer: [
        { id: 'settings', labelKey: 'nav.settings', defaultLabel: 'Settings', path: '/settings', icon: Settings, core: false },
        { id: 'documentation', labelKey: 'nav.documentation', defaultLabel: 'Documentation', path: '/docs', icon: HelpCircle, core: true },
        { id: 'campus', labelKey: 'nav.campus', defaultLabel: 'Campus', path: '/campus', icon: GraduationCap, core: true },
    ],
};

/**
 * The set of navigation ids that MUST always exist. `npm run verify`
 * (scripts/verify-template.js) fails the build if any is missing from this file.
 */
export const CORE_NAV_IDS = [
    'home',
    'copilots',
    'documents',
    'dashboards',
    'report-bot',
    'reports-explorer',
    'documentation',
    'campus',
];

// Flattened list of all navigable items (used to power the Ctrl+K search).
export const flattenNavItems = (nav = navigation) => {
    const items = [...(nav.primary || [])];
    (nav.sections || []).forEach((section) => {
        (section.items || []).forEach((item) => items.push(item));
    });
    return items.filter((item) => item.path);
};

export default navigation;
