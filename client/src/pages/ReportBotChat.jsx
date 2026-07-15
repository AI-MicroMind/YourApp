import React, { useState, useRef, useEffect } from 'react';
import { useTranslation, Trans } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { MMSelect } from '../sdk';
import { Layers, FileSpreadsheet, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import aiService from '../services/aiService';
import { exportMarkdownToExcel, hasMarkdownTable } from '../utils/exportMarkdownToExcel';
import { branding } from '../config/branding';

/**
 * ReportBotChat — multi-agent AI report assistant.
 *
 * Calls POST /api/v1/ai/chat/e2b with { question, scope, mode }. The backend
 * (controllers/aiController.js) resolves the scope to a MicroMind chatflow via
 * config/micromind.js (config.resolveScope). Ships with one generic scope; add
 * more by extending SCOPE_OPTIONS here + scopeMap/chatflows in config/micromind.js
 * + the reportBot.prompts.* keys in all 5 locales. See server/src/examples/reportbot/.
 *
 * Sessions are kept in localStorage (no backend persistence). All colors use the
 * Executive Gold theme CSS variables so the chat is legible in dark + light mode.
 */
const ReportBotChat = () => {
    const { t } = useTranslation();
    const { showToast, showConfirm } = useToast();

    // Scope: stable identifier on the wire; backend resolves it to a chatflow.
    // Display label comes from i18n. Add your own scopes here (and in the backend
    // scopeMap + per-scope prompt keys) to give the bot multiple agents.
    const SCOPE_OPTIONS = [
        { value: 'general', labelKey: 'reportBot.context.scopes.general' },
    ];

    const [sessions, setSessions] = useState([]);
    const [currentSessionId, setCurrentSessionId] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(false);
    const [taskContext, setTaskContext] = useState('general'); // Default scope
    const [activeMode, setActiveMode] = useState('Reports'); // Default mode
    const [sidebarCollapsed, setSidebarCollapsed] = useState(() => {
        try { return localStorage.getItem('reportBot.sidebarCollapsed') === 'true'; }
        catch (_) { return false; }
    });
    useEffect(() => {
        try { localStorage.setItem('reportBot.sidebarCollapsed', String(sidebarCollapsed)); }
        catch (_) { /* private mode / quota — silently fail */ }
    }, [sidebarCollapsed]);

    const getContextLabel = (scope) => {
        const opt = SCOPE_OPTIONS.find(o => o.value === scope);
        return opt ? t(opt.labelKey) : scope;
    };

    const getModeLabel = (m) => t(`aiChat.context.modes.${m.toLowerCase()}`);

    const [menuOpenForSession, setMenuOpenForSession] = useState(null);
    const [editingSessionId, setEditingSessionId] = useState(null);
    const [editingTitle, setEditingTitle] = useState('');

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);
    const [pendingInputFocus, setPendingInputFocus] = useState(false);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => { scrollToBottom(); }, [messages]);

    useEffect(() => {
        if (pendingInputFocus && inputRef.current) {
            inputRef.current.focus();
            const len = inputRef.current.value.length;
            try { inputRef.current.setSelectionRange(len, len); } catch (_) { /* old browsers */ }
            setPendingInputFocus(false);
        }
    }, [pendingInputFocus, currentSessionId]);

    // Close session menu when clicking outside.
    useEffect(() => {
        const handleClickOutside = () => { if (menuOpenForSession) setMenuOpenForSession(null); };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [menuOpenForSession]);

    const handleNewChat = async (initialMessage = null) => {
        try {
            const newSession = {
                id: `session-${Date.now()}`,
                title: t('aiChat.history.untitled'),
                context: JSON.stringify({ task: taskContext, mode: activeMode }),
                createdAt: new Date().toISOString(),
            };
            setSessions([newSession, ...sessions]);
            setCurrentSessionId(newSession.id);

            const greeting = {
                id: 'welcome',
                sender: 'ai',
                text: t('aiChat.messages.greeting', { context: getContextLabel(taskContext), mode: getModeLabel(activeMode) }),
                timestamp: new Date().toISOString(),
            };
            setMessages([greeting]);

            if (initialMessage) {
                await sendMessageToSession(newSession.id, initialMessage, [greeting]);
            }
        } catch (error) {
            console.error('Failed to create session', error);
            showToast(t('common.error'), 'error');
        }
    };

    const handleSelectSession = async (sessionId) => {
        try {
            const session = sessions.find(s => s.id === sessionId);
            if (!session) return;
            setCurrentSessionId(session.id);

            if (session.context) {
                const ctx = JSON.parse(session.context);
                setTaskContext(ctx.task || 'general');
                // Coerce legacy 'Analysis' mode to 'Reports'.
                setActiveMode(ctx.mode === 'Conversation' ? 'Conversation' : 'Reports');
            }

            const greeting = {
                id: 'welcome',
                sender: 'ai',
                text: t('aiChat.messages.welcomeBack', { context: getContextLabel(taskContext) }),
                timestamp: new Date().toISOString(),
            };
            setMessages([greeting]);
        } catch (error) {
            console.error('Failed to load session', error);
        }
    };

    const sendMessageToSession = async (sessionId, text, currentMessages) => {
        let textToSend = text;

        // Message amendment based on mode.
        if (activeMode === 'Conversation') {
            const allMessages = currentMessages || messages;
            const hasUserMessages = allMessages.some(m => m.sender === 'user');
            const lastAiMessage = [...allMessages].reverse().find(m => m.sender === 'ai');
            if (lastAiMessage && hasUserMessages) {
                textToSend = `your last response was to the user request: ${lastAiMessage.text}\n\nUser Request: ${text}`;
            }
        } else if (activeMode === 'Reports') {
            textToSend = `${text}. Return the results as a markdown table.`;
        }

        const tempId = Date.now();
        setMessages(prev => [...(currentMessages || prev), {
            id: tempId, sender: 'user', text, timestamp: new Date().toISOString(),
        }]);
        setLoading(true);

        try {
            // Goes through services/aiService (shared axios instance: base URL,
            // auth header, global 401 handling).
            let result;
            try {
                result = await aiService.sendE2BMessage({ question: textToSend, scope: taskContext, mode: activeMode });
            } catch (err) {
                if (!err.response) {
                    throw new Error(`NetworkError: ${err.message}`);
                }
                const status = err.response.status;
                const raw = err.response.data;
                let errorMessage = `API request failed with status ${status}`;
                const looksLikeHtml = typeof raw === 'string' && raw.trim().startsWith('<');
                if (looksLikeHtml || status === 504) {
                    errorMessage = t('aiChat.messages.gatewayTimeout');
                } else if (raw && typeof raw === 'object') {
                    errorMessage = raw.message || raw.error || errorMessage;
                } else if (typeof raw === 'string' && raw) {
                    errorMessage = raw;
                }
                throw new Error(errorMessage);
            }

            const aiResponseText = result.text || result.answer || result.response || '';

            setMessages(prev => {
                const filtered = prev.filter(m => m.id !== tempId);
                return [...filtered,
                    { id: `user-${tempId}`, sender: 'user', text, timestamp: new Date().toISOString() },
                    {
                        id: `ai-${Date.now()}`,
                        sender: 'ai',
                        text: aiResponseText || t('aiChat.messages.emptyResponse'),
                        question: text,
                        timestamp: new Date().toISOString(),
                    },
                ];
            });
        } catch (error) {
            console.error('Failed to send message', error);
            let userMessage = t('aiChat.messages.error');
            if (error.message.includes('500')) {
                userMessage = `⚠️ ${t('aiChat.messages.serverError')}`;
            } else if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
                userMessage = `⚠️ ${t('aiChat.messages.networkError')}`;
            } else if (error.message) {
                userMessage = `⚠️ ${error.message}`;
            }
            setMessages(prev => [...prev, {
                id: Date.now(), sender: 'ai', text: userMessage, timestamp: new Date().toISOString(), isError: true,
            }]);
        } finally {
            setLoading(false);
        }
    };

    const handleSendMessage = async (e, manualText = null) => {
        if (e) e.preventDefault();
        const textToSend = manualText || inputValue;
        if (!textToSend.trim() || !currentSessionId) return;
        setInputValue('');
        await sendMessageToSession(currentSessionId, textToSend, null);
    };

    const toggleMode = (mode) => setActiveMode(mode);

    const handleRenameSession = (sessionId, currentTitle) => {
        setEditingSessionId(sessionId);
        setEditingTitle(currentTitle || t('aiChat.history.untitled'));
        setMenuOpenForSession(null);
    };

    const saveRename = (sessionId) => {
        setSessions(prev => prev.map(s => (s.id === sessionId ? { ...s, title: editingTitle } : s)));
        setEditingSessionId(null);
        setEditingTitle('');
    };

    const cancelRename = () => {
        setEditingSessionId(null);
        setEditingTitle('');
    };

    const handleDeleteSession = (sessionId) => {
        showConfirm(t('aiChat.history.confirmDelete'), () => {
            setSessions(prev => prev.filter(s => s.id !== sessionId));
            if (currentSessionId === sessionId) {
                setCurrentSessionId(null);
                setMessages([]);
            }
        });
        setMenuOpenForSession(null);
    };

    // Fast-start prompts keyed by scope + mode: reportBot.prompts.<scope>.<mode>.{a,b,c}
    const getPrompts = () => {
        const modeKey = activeMode.toLowerCase(); // conversation | reports
        const base = `reportBot.prompts.${taskContext}.${modeKey}`;
        return ['a', 'b', 'c'].map(k => t(`${base}.${k}`));
    };

    const handlePromptChipClick = (prompt) => {
        if (!currentSessionId) handleNewChat();
        setInputValue(prompt);
        setPendingInputFocus(true);
    };

    return (
        <div style={{ display: 'flex', height: '80vh', minHeight: '560px', backgroundColor: 'var(--bg-surface)', borderRadius: '8px', overflow: 'hidden', border: '1px solid var(--border)' }}>

            {/* SIDEBAR */}
            <div style={{
                width: sidebarCollapsed ? '0' : '300px',
                visibility: sidebarCollapsed ? 'hidden' : 'visible',
                backgroundColor: 'var(--bg-surface)',
                borderRight: sidebarCollapsed ? 'none' : '1px solid var(--border)',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                transition: 'width 200ms ease, visibility 0ms linear 200ms',
                zIndex: 20,
            }}>
                <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.5rem' }}>
                        <h2 style={{ margin: 0, fontSize: '1.1rem', color: 'var(--text-primary)' }}>{t('aiChat.title')}</h2>
                    </div>
                    <button
                        onClick={() => handleNewChat()}
                        style={{
                            width: '100%', padding: '0.75rem', backgroundColor: 'var(--primary)', color: 'var(--on-primary)',
                            border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer',
                            display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                        }}
                    >
                        <span>+</span> {t('aiChat.newChat')}
                    </button>
                </div>

                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem' }}>
                    {/* Context Configuration */}
                    <div style={{ marginBottom: '2rem' }}>
                        <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '1rem' }}>{t('aiChat.context.title')}</h3>

                        <div style={{ marginBottom: '1rem' }}>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('aiChat.context.scope')}</label>
                            <MMSelect
                                value={taskContext}
                                onChange={(val) => setTaskContext(val)}
                                options={SCOPE_OPTIONS.map(o => ({ value: o.value, label: t(o.labelKey) }))}
                                icon={Layers}
                                style={{ height: '42px' }}
                            />
                        </div>

                        <div>
                            <label style={{ display: 'block', fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '0.5rem' }}>{t('aiChat.context.mode')}</label>
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                                {['Conversation', 'Reports'].map(mode => (
                                    <button
                                        key={mode}
                                        onClick={() => toggleMode(mode)}
                                        style={{
                                            padding: '0.25rem 0.75rem',
                                            borderRadius: '9999px',
                                            border: '1px solid',
                                            borderColor: activeMode === mode ? 'var(--primary)' : 'var(--border)',
                                            backgroundColor: activeMode === mode ? 'var(--primary)' : 'var(--bg-hover)',
                                            color: activeMode === mode ? 'var(--on-primary)' : 'var(--text-secondary)',
                                            fontSize: '0.75rem',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {t(`aiChat.context.modes.${mode.toLowerCase()}`)}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* History */}
                    <div>
                        <h3 style={{ fontSize: '0.75rem', textTransform: 'uppercase', color: 'var(--text-secondary)', letterSpacing: '0.05em', marginBottom: '1rem' }}>{t('aiChat.history.title')}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                            {sessions.map(session => (
                                <div
                                    key={session.id}
                                    style={{
                                        position: 'relative', display: 'flex', alignItems: 'center', gap: '0.5rem',
                                        padding: '0.75rem',
                                        backgroundColor: currentSessionId === session.id ? 'var(--bg-hover)' : 'transparent',
                                        borderRadius: '8px', cursor: 'pointer',
                                    }}
                                >
                                    {editingSessionId === session.id ? (
                                        <div style={{ flex: 1, display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                                            <input
                                                type="text"
                                                value={editingTitle}
                                                onChange={(e) => setEditingTitle(e.target.value)}
                                                onKeyDown={(e) => {
                                                    if (e.key === 'Enter') saveRename(session.id);
                                                    if (e.key === 'Escape') cancelRename();
                                                }}
                                                autoFocus
                                                style={{
                                                    flex: 1, padding: '0.25rem 0.5rem', border: '1px solid var(--primary)',
                                                    borderRadius: '4px', fontSize: '0.9rem', outline: 'none',
                                                    backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)',
                                                }}
                                            />
                                            <button onClick={() => saveRename(session.id)} style={{ padding: '0.25rem 0.5rem', backgroundColor: 'var(--primary)', color: 'var(--on-primary)', border: 'none', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}>✓</button>
                                            <button onClick={cancelRename} style={{ padding: '0.25rem 0.5rem', backgroundColor: 'var(--bg-hover)', color: 'var(--text-secondary)', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.75rem', cursor: 'pointer' }}>✕</button>
                                        </div>
                                    ) : (
                                        <>
                                            <div
                                                onClick={() => handleSelectSession(session.id)}
                                                style={{
                                                    flex: 1,
                                                    color: currentSessionId === session.id ? 'var(--primary)' : 'var(--text-secondary)',
                                                    fontSize: '0.9rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                                                }}
                                            >
                                                {session.title || t('aiChat.history.untitled')}
                                            </div>
                                            <div style={{ position: 'relative' }}>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        setMenuOpenForSession(menuOpenForSession === session.id ? null : session.id);
                                                    }}
                                                    style={{ background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', padding: '0.25rem', fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                                                >
                                                    ⋮
                                                </button>

                                                {menuOpenForSession === session.id && (
                                                    <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: '0.25rem', backgroundColor: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '8px', boxShadow: 'var(--shadow-md, 0 4px 6px rgba(0,0,0,0.3))', zIndex: 50, minWidth: '120px', overflow: 'hidden' }}>
                                                        <button
                                                            onClick={() => handleRenameSession(session.id, session.title)}
                                                            style={{ width: '100%', padding: '0.5rem 0.75rem', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--text-primary)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                        >
                                                            ✏️ {t('aiChat.history.rename')}
                                                        </button>
                                                        <button
                                                            onClick={() => handleDeleteSession(session.id)}
                                                            style={{ width: '100%', padding: '0.5rem 0.75rem', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '0.85rem', color: 'var(--danger-color)', display: 'flex', alignItems: 'center', gap: '0.5rem' }}
                                                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'var(--bg-hover)'}
                                                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                        >
                                                            🗑️ {t('aiChat.history.delete')}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* MAIN CHAT AREA */}
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', position: 'relative', backgroundColor: 'var(--bg-page)' }}>

                {/* Sidebar toggle */}
                <button
                    type="button"
                    onClick={() => setSidebarCollapsed(c => !c)}
                    title={sidebarCollapsed ? t('aiChat.toggle.expandSidebar') : t('aiChat.toggle.collapseSidebar')}
                    aria-label={sidebarCollapsed ? t('aiChat.toggle.expandSidebar') : t('aiChat.toggle.collapseSidebar')}
                    style={{
                        position: 'absolute', top: '0.75rem', insetInlineStart: '0.75rem', zIndex: 30,
                        width: '2rem', height: '2rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px',
                        color: 'var(--text-secondary)', cursor: 'pointer', transition: 'color 0.15s ease, border-color 0.15s ease',
                    }}
                    onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)'; }}
                    onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                >
                    {sidebarCollapsed ? <PanelLeftOpen size={16} /> : <PanelLeftClose size={16} />}
                </button>

                {!currentSessionId ? (
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                        <div style={{ marginBottom: '1.5rem' }}>
                            <img src="/assets/logo.png" alt={branding.appName} style={{ width: '64px', height: '64px', objectFit: 'contain' }} />
                        </div>
                        <h2 style={{ color: 'var(--text-primary)', marginBottom: '0.5rem' }}>{t('aiChat.welcome.title')}</h2>
                        <p style={{ marginBottom: '2rem', textAlign: 'center' }}>
                            <Trans i18nKey="aiChat.welcome.subtitle" values={{ context: getContextLabel(taskContext), mode: getModeLabel(activeMode) }}>
                                I'm ready to help with <strong>{taskContext}</strong> in <strong>{activeMode}</strong> mode.
                                <br />Select a prompt below to start immediately.
                            </Trans>
                        </p>

                        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '600px' }}>
                            {getPrompts().map((prompt, i) => (
                                <button
                                    key={i}
                                    onClick={() => handlePromptChipClick(prompt)}
                                    style={{
                                        padding: '0.75rem 1.5rem', backgroundColor: 'var(--bg-hover)', border: '1px solid var(--border)',
                                        borderRadius: '9999px', color: 'var(--primary)', fontWeight: '500', cursor: 'pointer', transition: 'all 0.2s',
                                    }}
                                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; e.currentTarget.style.transform = 'translateY(-2px)'; }}
                                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.transform = 'translateY(0)'; }}
                                >
                                    {prompt}
                                </button>
                            ))}
                        </div>

                        <div style={{ marginTop: '2rem' }}>
                            <button
                                onClick={() => handleNewChat()}
                                style={{ padding: '0.75rem 2rem', backgroundColor: 'var(--primary)', color: 'var(--on-primary)', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: 'pointer' }}
                            >
                                {t('aiChat.welcome.startBlank')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Messages */}
                        <div style={{ flex: 1, overflowY: 'auto', padding: '2rem', paddingTop: '3.25rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                            {messages.map((msg) => (
                                <div key={msg.id} style={{ display: 'flex', justifyContent: msg.sender === 'user' ? 'flex-end' : 'flex-start', alignItems: 'flex-start', gap: '1rem' }}>
                                    {msg.sender === 'ai' && (
                                        <div style={{ width: '32px', height: '32px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                            <img src="/assets/logo.png" alt="AI" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                                        </div>
                                    )}
                                    <div style={{ maxWidth: msg.sender === 'user' ? '70%' : '90%', display: 'flex', flexDirection: 'column', gap: '0.75rem', width: msg.sender === 'user' ? 'auto' : '100%' }}>
                                        <div
                                            style={{
                                                padding: '1rem 1.25rem',
                                                borderRadius: '16px',
                                                borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '16px',
                                                borderTopRightRadius: msg.sender === 'user' ? '4px' : '16px',
                                                backgroundColor: msg.sender === 'user' ? 'var(--primary)' : 'var(--bg-card)',
                                                color: msg.sender === 'user' ? 'var(--on-primary)' : 'var(--text-primary)',
                                                border: msg.sender === 'ai' ? '1px solid var(--border)' : 'none',
                                                lineHeight: '1.65',
                                                width: 'fit-content',
                                                maxWidth: '100%',
                                                overflowX: 'auto',
                                            }}>
                                            {msg.sender === 'ai' ? (
                                                <>
                                                    <ReactMarkdown
                                                        remarkPlugins={[remarkGfm]}
                                                        components={{
                                                            table: ({ node, ...props }) => {
                                                                let columnCount = 0;
                                                                try {
                                                                    const thead = node?.children?.find(c => c.tagName === 'thead');
                                                                    const firstRow = thead?.children?.find(c => c.tagName === 'tr');
                                                                    columnCount = firstRow?.children?.filter(c => c.tagName === 'th').length || 0;
                                                                } catch (_) { /* default to comfortable padding */ }
                                                                const cellPadding = columnCount > 5 ? '0.5rem' : '0.75rem';
                                                                return (
                                                                    <div style={{
                                                                        maxHeight: '500px', overflow: 'auto', marginTop: '0.5rem', marginBottom: '0.5rem',
                                                                        border: '1px solid var(--border)', borderRadius: '6px',
                                                                        '--rb-cell-padding': cellPadding,
                                                                    }}>
                                                                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.9rem' }} {...props} />
                                                                    </div>
                                                                );
                                                            },
                                                            thead: ({ ...props }) => (
                                                                <thead style={{ backgroundColor: 'var(--bg-hover)', borderBottom: '2px solid var(--border)', position: 'sticky', top: 0, zIndex: 1 }} {...props} />
                                                            ),
                                                            th: ({ ...props }) => (
                                                                <th style={{ padding: 'var(--rb-cell-padding, 0.75rem)', textAlign: 'left', fontWeight: '600', color: 'var(--text-secondary)', borderBottom: '1px solid var(--border)' }} {...props} />
                                                            ),
                                                            td: ({ ...props }) => (
                                                                <td style={{ padding: 'var(--rb-cell-padding, 0.75rem)', borderBottom: '1px solid var(--border)', color: 'var(--text-primary)' }} {...props} />
                                                            ),
                                                            tr: ({ ...props }) => (
                                                                <tr style={{ borderBottom: '1px solid var(--border)' }} {...props} />
                                                            ),
                                                            code: ({ inline, ...props }) => (
                                                                inline ?
                                                                    <code style={{ backgroundColor: 'var(--bg-hover)', padding: '0.2rem 0.4rem', borderRadius: '4px', fontSize: '0.9em', color: 'var(--primary)' }} {...props} /> :
                                                                    <code style={{ display: 'block', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', padding: '1rem', borderRadius: '8px', overflowX: 'auto', marginTop: '0.5rem', marginBottom: '0.5rem' }} {...props} />
                                                            ),
                                                            p: ({ ...props }) => (<p style={{ margin: '0.75rem 0' }} {...props} />),
                                                            ul: ({ ...props }) => (<ul style={{ margin: '0.5rem 0', paddingInlineStart: '1.5rem', lineHeight: '1.5' }} {...props} />),
                                                            ol: ({ ...props }) => (<ol style={{ margin: '0.5rem 0', paddingInlineStart: '1.5rem', lineHeight: '1.5' }} {...props} />),
                                                            li: ({ ...props }) => (<li style={{ marginBottom: '0.25rem' }} {...props} />),
                                                            strong: ({ ...props }) => (<strong style={{ fontWeight: '600', color: 'var(--primary)' }} {...props} />),
                                                        }}
                                                    >
                                                        {msg.text}
                                                    </ReactMarkdown>

                                                    {hasMarkdownTable(msg.text) && (
                                                        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '0.75rem', borderTop: '1px solid var(--border)', paddingTop: '0.5rem' }}>
                                                            <button
                                                                type="button"
                                                                onClick={() => exportMarkdownToExcel(msg.text, msg.question)}
                                                                title={t('aiChat.actions.exportExcel')}
                                                                style={{ display: 'inline-flex', alignItems: 'center', gap: '0.375rem', padding: '0.375rem 0.75rem', background: 'transparent', border: '1px solid var(--border)', borderRadius: '6px', color: 'var(--text-secondary)', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.15s' }}
                                                                onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--primary)'; e.currentTarget.style.borderColor = 'var(--primary)'; }}
                                                                onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-secondary)'; e.currentTarget.style.borderColor = 'var(--border)'; }}
                                                            >
                                                                <FileSpreadsheet size={14} />
                                                                {t('aiChat.actions.exportExcel')}
                                                            </button>
                                                        </div>
                                                    )}
                                                </>
                                            ) : (
                                                msg.text
                                            )}
                                        </div>
                                    </div>

                                    {msg.sender === 'user' && (
                                        <div style={{ width: '32px', height: '32px', borderRadius: '50%', backgroundColor: 'var(--bg-hover)', border: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-primary)', flexShrink: 0 }}>👤</div>
                                    )}
                                </div>
                            ))}
                            {loading && (
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <div style={{ width: '32px', height: '32px', flexShrink: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <img src="/assets/logo.png" alt={branding.appName} style={{ width: '100%', height: '100%', objectFit: 'contain', animation: 'mm-spin 2s linear infinite' }} />
                                    </div>
                                    <div style={{ padding: '1rem', backgroundColor: 'var(--bg-card)', borderRadius: '16px', borderTopLeftRadius: '4px', color: 'var(--text-secondary)', border: '1px solid var(--border)' }}>
                                        {t('aiChat.messages.thinking')}
                                    </div>
                                </div>
                            )}
                            <div ref={messagesEndRef} />
                        </div>

                        {/* Input Area */}
                        <div style={{ padding: '1.5rem 2rem', backgroundColor: 'var(--bg-surface)', borderTop: '1px solid var(--border)' }}>
                            {/* Fast Start Prompts */}
                            <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1rem', overflowX: 'auto', paddingBottom: '0.5rem' }}>
                                {getPrompts().map((prompt, i) => (
                                    <button
                                        key={i}
                                        onClick={() => handlePromptChipClick(prompt)}
                                        style={{ padding: '0.5rem 1rem', borderRadius: '9999px', border: '1px solid var(--primary)', backgroundColor: 'transparent', color: 'var(--text-primary)', fontSize: '0.85rem', cursor: 'pointer', whiteSpace: 'nowrap', transition: 'all 0.2s', fontWeight: '500' }}
                                        onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(var(--primary-rgb), 0.12)'; }}
                                        onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'transparent'; }}
                                    >
                                        {prompt}
                                    </button>
                                ))}
                            </div>

                            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: '1rem' }}>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={inputValue}
                                    onChange={(e) => setInputValue(e.target.value)}
                                    placeholder={t('aiChat.input.placeholder')}
                                    style={{ flex: 1, padding: '1rem 1.5rem', borderRadius: '12px', border: '1px solid var(--border)', backgroundColor: 'var(--bg-input)', color: 'var(--text-primary)', fontSize: '1rem', outline: 'none' }}
                                />
                                <button
                                    type="submit"
                                    disabled={!inputValue.trim() || loading}
                                    style={{ padding: '0 1.5rem', borderRadius: '12px', border: 'none', backgroundColor: 'var(--primary)', color: 'var(--on-primary)', fontWeight: 'bold', cursor: inputValue.trim() ? 'pointer' : 'not-allowed', opacity: inputValue.trim() ? 1 : 0.5 }}
                                >
                                    {t('aiChat.input.send')}
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </div>
            <style>{`
                @keyframes mm-spin {
                    from { transform: rotate(0deg); }
                    to { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};

export default ReportBotChat;
