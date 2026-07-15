/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useState, useRef, useEffect, useCallback } from 'react';
import { DEFAULT_PALETTE, isValidPalette } from '../config/themes';

/**
 * Single owner of the two theme axes:
 *   mode    → data-theme   ("dark" | "light")   — day/night
 *   palette → data-palette (see config/themes.js) — brand family
 *
 * Both are persisted in localStorage ('theme', 'palette') and mirrored as
 * attributes on <html>. index.html applies them pre-paint (FOUC guard);
 * this provider is the only writer after boot.
 *
 * Setters write the attributes SYNCHRONOUSLY (before React re-renders) so
 * consumers that read getComputedStyle during render (e.g. SmartChart)
 * always see the new palette's resolved tokens.
 */

const readStored = (key) => {
    try { return localStorage.getItem(key); } catch { return null; }
};

const writeStored = (key, value) => {
    try { localStorage.setItem(key, value); } catch { /* storage blocked (private mode) — theme just won't persist */ }
};

const apply = (mode, palette) => {
    document.documentElement.setAttribute('data-theme', mode);
    document.documentElement.setAttribute('data-palette', palette);
    writeStored('theme', mode);
    writeStored('palette', palette);
};

// Stored values win; fall back to the attributes the pre-paint script set.
// Migration from v1.2 (single 'theme' key): light users were on the teal
// "Operatives" look, dark users on gold — preserve their exact look.
const resolveInitial = () => {
    const html = document.documentElement;
    const storedMode = readStored('theme') || html.getAttribute('data-theme');
    const mode = storedMode === 'light' ? 'light' : 'dark';
    const storedPalette = readStored('palette') || html.getAttribute('data-palette');
    const palette = isValidPalette(storedPalette)
        ? storedPalette
        : (mode === 'light' ? 'teal' : DEFAULT_PALETTE);
    return { mode, palette };
};

const ThemeContext = createContext(null);

export const useTheme = () => {
    const context = useContext(ThemeContext);
    if (!context) throw new Error('useTheme must be used within ThemeProvider');
    return context;
};

export const ThemeProvider = ({ children }) => {
    const [state, setState] = useState(resolveInitial);
    const stateRef = useRef(state);

    // Normalize attributes + persist the migrated palette once on mount
    // (idempotent — safe under StrictMode's double invoke).
    useEffect(() => {
        apply(stateRef.current.mode, stateRef.current.palette);
    }, []);

    const update = useCallback((partial) => {
        const next = { ...stateRef.current, ...partial };
        stateRef.current = next;
        apply(next.mode, next.palette);
        setState(next);
    }, []);

    const setMode = useCallback((mode) => {
        update({ mode: mode === 'light' ? 'light' : 'dark' });
    }, [update]);

    const setPalette = useCallback((palette) => {
        update({ palette: isValidPalette(palette) ? palette : DEFAULT_PALETTE });
    }, [update]);

    const toggleMode = useCallback(() => {
        update({ mode: stateRef.current.mode === 'dark' ? 'light' : 'dark' });
    }, [update]);

    return (
        <ThemeContext.Provider value={{ mode: state.mode, palette: state.palette, setMode, setPalette, toggleMode }}>
            {children}
        </ThemeContext.Provider>
    );
};
