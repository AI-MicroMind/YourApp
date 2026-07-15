import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

/**
 * AppLayout - Main application shell
 * 
 * Renders the fixed sidebar (240px) on the left and the page content
 * area on the right using React Router's <Outlet />.
 *
 * Mounted as the layout route element for all protected routes (App.jsx).
 *
 *
 * ⚠️ IMPORTANT: Sidebar is rendered HERE (outside <Outlet />) to ensure
 * it stays mounted during all route transitions. NEVER move <Sidebar />
 * inside individual page components or inside <Routes> — doing so causes
 * the sidebar to unmount and disappear on navigation.
 */
const AppLayout = () => {
    return (
        <div style={{
            display: 'flex',
            minHeight: '100vh',
            background: 'var(--bg-page, #0F0F0F)',
        }}>
            <Sidebar />
            <main style={{
                flex: 1,
                marginInlineStart: '240px',
                padding: '24px',
                overflowY: 'auto',
            }}>
                <Outlet />
            </main>
        </div>
    );
};

export default AppLayout;
