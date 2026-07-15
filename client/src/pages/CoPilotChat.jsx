import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { User, Send, CalendarPlus, RotateCcw } from 'lucide-react';
import { useToast } from '../contexts/ToastContext';
import copilotService from '../services/copilotService';
import { branding } from '../config/branding';

// Brand accent (Executive Gold). Surfaces use CSS variables so the chat is
// legible in both dark and light mode (template rule #1 — no hardcoded colors).
const BRAND = 'var(--primary)';
const BRAND_SOFT = 'rgba(var(--primary-rgb), 0.12)';

// LocalStorage key for chat history persistence across page refreshes.
// Versioned so we can break the schema later without colliding with stale data.
const STORAGE_KEY = 'copilot.chat.history.v1';

// Suggested-prompt chips shown above the input only when the chat has no user
// messages yet. Clicking populates the input (not auto-submit) so the user can edit.
const SUGGESTED_PROMPTS = [
    'copilot.suggestions.a',
    'copilot.suggestions.b',
    'copilot.suggestions.c',
];

// Inline-styled Markdown components — keeps tables / headers / emphasis legible
// inside chat bubbles without a separate CSS file. remarkGfm gives pipe-table +
// alignment support; the `align` attribute reflects `|---:|` column alignment.
const MARKDOWN_COMPONENTS = {
    h1: ({ node, ...props }) => (
        <h3 style={{ margin: '0.75rem 0 0.4rem', color: 'var(--text-primary)', fontSize: '1.05rem', fontWeight: 600 }} {...props} />
    ),
    h2: ({ node, ...props }) => (
        <h3 style={{ margin: '0.75rem 0 0.35rem', color: 'var(--text-primary)', fontSize: '1rem', fontWeight: 600 }} {...props} />
    ),
    h3: ({ node, ...props }) => (
        <h4 style={{ margin: '0.6rem 0 0.3rem', color: 'var(--text-primary)', fontSize: '0.95rem', fontWeight: 600, letterSpacing: '0.01em' }} {...props} />
    ),
    p: ({ node, ...props }) => (
        <p style={{ margin: '0.35rem 0', color: 'var(--text-secondary)', lineHeight: 1.5 }} {...props} />
    ),
    strong: ({ node, ...props }) => (
        <strong style={{ color: 'var(--text-primary)', fontWeight: 700 }} {...props} />
    ),
    em: ({ node, ...props }) => (
        <em style={{ color: 'var(--text-secondary)' }} {...props} />
    ),
    ul: ({ node, ...props }) => (
        <ul style={{ margin: '0.35rem 0', paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} {...props} />
    ),
    ol: ({ node, ...props }) => (
        <ol style={{ margin: '0.35rem 0', paddingLeft: '1.25rem', color: 'var(--text-secondary)' }} {...props} />
    ),
    li: ({ node, ...props }) => (
        <li style={{ margin: '0.15rem 0', lineHeight: 1.45 }} {...props} />
    ),
    code: ({ node, inline, ...props }) =>
        inline ? (
            <code style={{
                background: 'var(--bg-hover)',
                color: 'var(--text-primary)',
                padding: '0.1rem 0.35rem',
                borderRadius: '3px',
                fontSize: '0.88em',
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
            }} {...props} />
        ) : (
            <code style={{
                display: 'block',
                background: 'var(--bg-input)',
                color: 'var(--text-primary)',
                padding: '0.6rem 0.75rem',
                borderRadius: '4px',
                fontSize: '0.85em',
                fontFamily: 'ui-monospace, SFMono-Regular, monospace',
                overflowX: 'auto',
                whiteSpace: 'pre',
            }} {...props} />
        ),
    table: ({ node, ...props }) => (
        <div style={{ overflowX: 'auto', margin: '0.5rem 0' }}>
            <table style={{
                borderCollapse: 'collapse',
                width: '100%',
                fontSize: '0.9rem',
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: '4px',
                overflow: 'hidden',
            }} {...props} />
        </div>
    ),
    thead: ({ node, ...props }) => (
        <thead style={{ background: 'var(--bg-hover)' }} {...props} />
    ),
    th: ({ node, align, style, ...props }) => (
        <th style={{
            textAlign: align || 'left',
            padding: '0.5rem 0.75rem',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            fontSize: '0.85rem',
            borderBottom: '1px solid var(--border)',
            letterSpacing: '0.01em',
            ...style,
        }} {...props} />
    ),
    td: ({ node, align, style, ...props }) => (
        <td style={{
            textAlign: align || 'left',
            padding: '0.45rem 0.75rem',
            color: 'var(--text-primary)',
            borderBottom: '1px solid var(--border)',
            ...style,
        }} {...props} />
    ),
    tr: ({ node, ...props }) => (
        <tr style={{ background: 'transparent' }} {...props} />
    ),
    hr: ({ node, ...props }) => (
        <hr style={{ border: 'none', borderTop: '1px solid var(--border)', margin: '0.75rem 0' }} {...props} />
    ),
};

// CoPilotChat — the My Co-Pilot screen. Wraps the intent-bridge endpoints:
//   POST /api/v1/copilot/propose   →  agent narrative + (optional) proposed_actions
//   POST /api/v1/copilot/execute   →  runs a confirmed action via the bridge
// Single thread, localStorage persistence, text confirmation with [Confirm] /
// [Cancel] buttons per proposed action. With an empty intent registry the backend
// returns no actions, so it behaves as a pure chat assistant.

const CoPilotChat = () => {
    const { t } = useTranslation();
    const { showToast } = useToast();

    const initialGreeting = () => ({
        id: 'welcome',
        sender: 'ai',
        text: t('copilot.greeting'),
        timestamp: new Date().toISOString(),
    });

    // Hydrate from localStorage on first render; fall back to a fresh greeting.
    const [messages, setMessages] = useState(() => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                const parsed = JSON.parse(stored);
                if (Array.isArray(parsed) && parsed.length > 0) return parsed;
            }
        } catch (_) { /* private mode / quota / parse error — fall through */ }
        return [initialGreeting()];
    });
    const [inputValue, setInputValue] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef(null);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    useEffect(() => {
        try { localStorage.setItem(STORAGE_KEY, JSON.stringify(messages)); }
        catch (_) { /* quota / private mode — silently skip */ }
    }, [messages]);

    const handleClearChat = () => {
        setMessages([initialGreeting()]);
        try { localStorage.removeItem(STORAGE_KEY); } catch (_) { /* ignore */ }
    };

    const hasUserMessages = messages.some(m => m.sender === 'user');

    // ---------- API calls ----------

    const handleSend = async () => {
        const question = inputValue.trim();
        if (!question || loading) return;
        setInputValue('');

        const userMsg = {
            id: `u-${Date.now()}`,
            sender: 'user',
            text: question,
            timestamp: new Date().toISOString(),
        };
        setMessages(prev => [...prev, userMsg]);
        setLoading(true);

        try {
            // Goes through services/copilotService (shared axios instance: base
            // URL, auth header, global 401 handling).
            let data;
            try {
                data = await copilotService.propose(question);
            } catch (err) {
                const status = err.response?.status;
                const raw = err.response?.data;
                let errMessage = status ? `Request failed (${status})` : (err.message || 'Network error');
                const looksLikeHtml = typeof raw === 'string' && raw.trim().startsWith('<');
                if (status === 504 || looksLikeHtml) {
                    errMessage = t('copilot.errors.timeout');
                } else if (raw && typeof raw === 'object' && raw.message) {
                    errMessage = raw.message;
                }
                setMessages(prev => [...prev, {
                    id: `e-${Date.now()}`,
                    sender: 'ai',
                    text: `**Error:** ${errMessage}`,
                    timestamp: new Date().toISOString(),
                }]);
                return;
            }

            const aiMsg = {
                id: `a-${Date.now()}`,
                sender: 'ai',
                text: data.text || '',
                proposedActions: Array.isArray(data.proposed_actions) ? data.proposed_actions : [],
                timestamp: new Date().toISOString(),
            };
            setMessages(prev => [...prev, aiMsg]);
        } catch (err) {
            console.error('CoPilot propose error:', err);
            setMessages(prev => [...prev, {
                id: `e-${Date.now()}`,
                sender: 'ai',
                text: `**Error:** ${err.message || 'Network error'}`,
                timestamp: new Date().toISOString(),
            }]);
        } finally {
            setLoading(false);
        }
    };

    const updateActionState = (msgId, actionId, patch) => {
        setMessages(prev => prev.map(m => {
            if (m.id !== msgId) return m;
            return {
                ...m,
                proposedActions: (m.proposedActions || []).map(a =>
                    a.actionId === actionId ? { ...a, ...patch } : a
                ),
            };
        }));
    };

    const handleConfirmAction = async (msgId, action) => {
        updateActionState(msgId, action.actionId, { state: 'confirming' });
        try {
            const data = await copilotService.execute([
                { actionId: action.actionId, type: action.type, payload: action.payload },
            ]);
            const result = data?.results?.[0];

            if (result?.success) {
                updateActionState(msgId, action.actionId, {
                    state: result.idempotent ? 'idempotent' : 'confirmed',
                });
                showToast(t('copilot.actionConfirmed'), 'success');
            } else {
                const errorKey = result?.error?.key || 'copilot.errors.bridgeException';
                const errorParams = result?.error?.params || {};
                const errMsg = t(errorKey, errorParams);
                updateActionState(msgId, action.actionId, { state: 'error', errorMessage: errMsg });
                showToast(errMsg, 'error');
            }
        } catch (err) {
            console.error('CoPilot execute error:', err);
            updateActionState(msgId, action.actionId, {
                state: 'error',
                errorMessage: err.message || 'Network error',
            });
        }
    };

    const handleCancelAction = (msgId, action) => {
        updateActionState(msgId, action.actionId, { state: 'cancelled' });
    };

    // ---------- render ----------

    const renderMessage = (msg) => {
        if (msg.sender === 'user') {
            return (
                <div key={msg.id} style={{
                    display: 'flex',
                    flexDirection: 'row-reverse',
                    alignItems: 'flex-start',
                    gap: '0.6rem',
                    margin: '0.85rem 0',
                }}>
                    <UserAvatar />
                    <div style={{
                        backgroundColor: BRAND,
                        color: 'var(--on-primary)',
                        padding: '0.7rem 1rem',
                        borderRadius: '14px 14px 4px 14px',
                        maxWidth: '70%',
                        whiteSpace: 'pre-wrap',
                        lineHeight: 1.45,
                        fontWeight: 500,
                    }}>
                        {msg.text}
                    </div>
                </div>
            );
        }
        return (
            <div key={msg.id} style={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: '0.6rem',
                margin: '0.85rem 0',
            }}>
                <AgentAvatar />
                <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                        color: BRAND,
                        fontSize: '0.78rem',
                        fontWeight: 700,
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        marginBottom: '0.3rem',
                    }}>
                        {t('copilot.agentName')}
                    </div>
                    <div style={{
                        backgroundColor: 'var(--bg-card)',
                        color: 'var(--text-primary)',
                        padding: '0.8rem 1rem',
                        borderRadius: '4px 14px 14px 14px',
                        maxWidth: '90%',
                        lineHeight: 1.5,
                        border: '1px solid var(--border)',
                    }}>
                        <div className="copilot-markdown">
                            <ReactMarkdown remarkPlugins={[remarkGfm]} components={MARKDOWN_COMPONENTS}>
                                {msg.text || ''}
                            </ReactMarkdown>
                        </div>
                        {(msg.proposedActions || []).map(action => (
                            <ActionBlock
                                key={action.actionId}
                                action={action}
                                msgId={msg.id}
                                onConfirm={handleConfirmAction}
                                onCancel={handleCancelAction}
                                t={t}
                            />
                        ))}
                    </div>
                </div>
            </div>
        );
    };

    const sendDisabled = loading || !inputValue.trim();

    return (
        <div style={{
            display: 'flex',
            flexDirection: 'column',
            height: '72vh',
            background: 'var(--bg-page)',
            borderRadius: '12px',
            border: '1px solid var(--border)',
            overflow: 'hidden',
            boxShadow: 'var(--shadow-md, 0 4px 18px rgba(0, 0, 0, 0.35))',
        }}>
            {/* Inline keyframes for the typing-dots loading state. */}
            <style>{`
                @keyframes copilotDotBounce {
                    0%, 80%, 100% { opacity: 0.25; transform: translateY(0); }
                    40%           { opacity: 1;    transform: translateY(-3px); }
                }
                .copilot-typing-dot {
                    display: inline-block;
                    width: 6px; height: 6px;
                    margin: 0 2px;
                    background: var(--text-secondary);
                    border-radius: 50%;
                    animation: copilotDotBounce 1.4s infinite both;
                }
                .copilot-typing-dot:nth-child(2) { animation-delay: 0.15s; }
                .copilot-typing-dot:nth-child(3) { animation-delay: 0.30s; }
            `}</style>

            {/* Header strip with the persistence-clear control. */}
            {hasUserMessages && (
                <div style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    padding: '0.5rem 1rem',
                    borderBottom: '1px solid var(--border)',
                    background: 'var(--bg-surface)',
                }}>
                    <button
                        onClick={handleClearChat}
                        title={t('copilot.clearChatTooltip')}
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '0.3rem',
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--text-secondary)',
                            fontSize: '0.8rem',
                            cursor: 'pointer',
                            padding: '0.2rem 0.4rem',
                        }}
                    >
                        <RotateCcw size={13} />
                        {t('copilot.clearChat')}
                    </button>
                </div>
            )}

            <div style={{ flex: 1, overflowY: 'auto', padding: '1rem' }}>
                {messages.map(renderMessage)}
                {loading && (
                    <div style={{
                        display: 'flex',
                        alignItems: 'flex-start',
                        gap: '0.6rem',
                        margin: '0.85rem 0',
                    }}>
                        <AgentAvatar />
                        <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                                color: BRAND,
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                letterSpacing: '0.04em',
                                textTransform: 'uppercase',
                                marginBottom: '0.3rem',
                            }}>
                                {t('copilot.agentName')}
                            </div>
                            <div style={{
                                backgroundColor: 'var(--bg-card)',
                                color: 'var(--text-secondary)',
                                padding: '0.9rem 1.1rem',
                                borderRadius: '4px 14px 14px 14px',
                                display: 'inline-block',
                                border: '1px solid var(--border)',
                            }} aria-label={t('copilot.thinking')}>
                                <span className="copilot-typing-dot" />
                                <span className="copilot-typing-dot" />
                                <span className="copilot-typing-dot" />
                            </div>
                        </div>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Suggested-prompt chips — visible only on cold start. */}
            {!hasUserMessages && (
                <div style={{
                    display: 'flex',
                    gap: '0.45rem',
                    flexWrap: 'wrap',
                    padding: '0 1rem 0.75rem',
                    borderTop: '1px solid var(--border)',
                    paddingTop: '0.75rem',
                }}>
                    {SUGGESTED_PROMPTS.map(key => (
                        <SuggestionChip key={key} label={t(key)} onClick={() => setInputValue(t(key))} />
                    ))}
                </div>
            )}

            <div style={{
                display: 'flex',
                padding: '0.75rem',
                borderTop: '1px solid var(--border)',
                background: 'var(--bg-surface)',
                gap: '0.5rem',
            }}>
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyDown={(e) => { if (e.key === 'Enter' && !loading) handleSend(); }}
                    placeholder={t('copilot.inputPlaceholder')}
                    disabled={loading}
                    style={{
                        flex: 1,
                        padding: '0.75rem 1rem',
                        background: 'var(--bg-input)',
                        color: 'var(--text-primary)',
                        border: '1px solid var(--border)',
                        borderRadius: '8px',
                        fontSize: '0.95rem',
                        outline: 'none',
                    }}
                    onFocus={(e) => { e.currentTarget.style.borderColor = 'var(--primary)'; }}
                    onBlur={(e) => { e.currentTarget.style.borderColor = 'var(--border)'; }}
                />
                <button
                    onClick={handleSend}
                    disabled={sendDisabled}
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '0.4rem',
                        padding: '0.7rem 1.4rem',
                        background: sendDisabled ? 'var(--bg-hover)' : BRAND,
                        color: sendDisabled ? 'var(--text-secondary)' : 'var(--on-primary)',
                        border: 'none',
                        borderRadius: '8px',
                        cursor: sendDisabled ? 'not-allowed' : 'pointer',
                        fontWeight: 700,
                        fontSize: '0.92rem',
                        transition: 'background 0.15s',
                    }}
                >
                    <Send size={15} />
                    {t('copilot.send')}
                </button>
            </div>
        </div>
    );
};

// ---------- Small presentational helpers ----------

const AgentAvatar = () => (
    <div style={{
        width: '32px', height: '32px',
        flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
        <img
            src="/assets/logo.png"
            alt={branding.appName}
            style={{ width: '100%', height: '100%', objectFit: 'contain' }}
        />
    </div>
);

const UserAvatar = () => (
    <div style={{
        width: '32px', height: '32px',
        borderRadius: '50%',
        background: 'var(--bg-surface)',
        border: '1px solid var(--border)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
        color: 'var(--text-secondary)',
    }}>
        <User size={16} />
    </div>
);

const SuggestionChip = ({ label, onClick }) => {
    const [hover, setHover] = useState(false);
    return (
        <button
            onClick={onClick}
            onMouseEnter={() => setHover(true)}
            onMouseLeave={() => setHover(false)}
            style={{
                padding: '0.4rem 0.85rem',
                background: hover ? BRAND_SOFT : 'var(--bg-card)',
                border: `1px solid ${hover ? 'var(--primary)' : 'var(--border)'}`,
                borderRadius: '20px',
                color: hover ? 'var(--text-primary)' : 'var(--text-secondary)',
                fontSize: '0.82rem',
                cursor: 'pointer',
                transition: 'all 0.15s',
                whiteSpace: 'nowrap',
            }}
        >
            {label}
        </button>
    );
};

// ---------- ActionBlock ----------

const ActionBlock = ({ action, msgId, onConfirm, onCancel, t }) => {
    const state = action.state || 'pending';
    const label = t(action.humanLabelKey || 'copilot.actions.generic');

    // Pick an icon by action type. Extend this map as you register intents.
    const ActionIcon = CalendarPlus;

    return (
        <div style={{
            marginTop: '0.9rem',
            padding: '0.85rem 1rem',
            background: 'var(--bg-surface)',
            borderLeft: '3px solid var(--primary)',
            border: '1px solid var(--border)',
            borderLeftWidth: '3px',
            borderLeftColor: 'var(--primary)',
            borderRadius: '6px',
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.35rem' }}>
                <ActionIcon size={16} color={BRAND} strokeWidth={2.2} />
                <span style={{ fontWeight: 700, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                    {label}
                </span>
            </div>
            <div style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '0.85rem', lineHeight: 1.45 }}>
                {action.summary}
            </div>

            {state === 'pending' && (
                <div style={{ display: 'flex', gap: '0.6rem' }}>
                    <button
                        onClick={() => onConfirm(msgId, action)}
                        style={{
                            padding: '0.5rem 1.25rem',
                            background: BRAND,
                            color: 'var(--on-primary)',
                            border: 'none',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                        }}
                    >
                        {t('copilot.confirmAction')}
                    </button>
                    <button
                        onClick={() => onCancel(msgId, action)}
                        style={{
                            padding: '0.5rem 1.25rem',
                            background: 'transparent',
                            color: 'var(--text-secondary)',
                            border: '1px solid var(--border)',
                            borderRadius: '6px',
                            cursor: 'pointer',
                            fontSize: '0.88rem',
                        }}
                    >
                        {t('copilot.cancelAction')}
                    </button>
                </div>
            )}

            {state === 'confirming' && (
                <div style={{ color: 'var(--primary)', fontStyle: 'italic', fontSize: '0.88rem' }}>
                    {t('copilot.confirming')}
                </div>
            )}

            {state === 'confirmed' && (
                <div style={{ color: 'var(--success-color)', fontWeight: 600, fontSize: '0.9rem' }}>
                    ✓ {t('copilot.actionConfirmed')}
                </div>
            )}

            {state === 'idempotent' && (
                <div style={{ color: 'var(--success-color)', fontWeight: 600, fontSize: '0.9rem' }}>
                    ✓ {t('copilot.actionIdempotent')}
                </div>
            )}

            {state === 'cancelled' && (
                <div style={{ color: 'var(--text-secondary)', fontSize: '0.88rem' }}>
                    {t('copilot.actionCancelled')}
                </div>
            )}

            {state === 'error' && (
                <div style={{ color: 'var(--danger-color)', fontSize: '0.88rem' }}>
                    ✗ {action.errorMessage}
                </div>
            )}
        </div>
    );
};

export default CoPilotChat;
