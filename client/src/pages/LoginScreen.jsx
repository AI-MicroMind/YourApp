import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import authService from '../services/authService';
import { useToast } from '../contexts/ToastContext';
import { User, Lock, ArrowRight, ShieldCheck } from 'lucide-react';
import { MMButton, MMInput } from '../sdk';
import { branding } from '../config/branding';

const LoginScreen = () => {
    const { t } = useTranslation();
    const { showToast } = useToast();
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [requires2FA, setRequires2FA] = useState(false);
    const [twoFactorToken, setTwoFactorToken] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const res = await authService.login(username, password, requires2FA ? twoFactorToken : null);

            // Server signals a two-factor challenge — show the code step and stop.
            if (res?.requires2FA) {
                setRequires2FA(true);
                setLoading(false);
                return;
            }

            // All roles land on the home dashboard. Add role-specific
            // portals here if your app needs them.
            navigate('/');
        } catch (err) {
            showToast(
                requires2FA
                    ? (err.response?.data?.message || t('auth.login.invalid2fa'))
                    : t('auth.login.invalidCredentials'),
                'error'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-page)',
            padding: '2rem'
        }}>
            {/* Login Card */}
            <div style={{
                width: '100%',
                maxWidth: '440px',
                backgroundColor: 'var(--bg-surface)',
                borderRadius: '12px',
                border: '1px solid var(--border)',
                overflow: 'hidden',
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{
                    padding: '2.5rem 2rem 2rem 2rem',
                    textAlign: 'center',
                    borderBottom: '1px solid var(--border)'
                }}>
                    {/* Logo — Replace with your brand logo via Prompt 1.5 */}
                    <div style={{
                        width: '64px',
                        height: '64px',
                        margin: '0 auto 1.5rem auto',
                        background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
                        borderRadius: '12px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '28px',
                        fontWeight: '700',
                        color: 'var(--on-primary)',
                        letterSpacing: '1px'
                    }}>
                        ★
                    </div>

                    {/* Title — Replace with your app name via Prompt 1.5 */}
                    <h1 style={{
                        margin: '0 0 0.5rem 0',
                        fontSize: '1.75rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)'
                    }}>
                        {branding.appName}
                    </h1>
                    <p style={{
                        margin: 0,
                        fontSize: '13px',
                        fontWeight: '600',
                        color: 'var(--primary)',
                        textTransform: 'uppercase',
                        letterSpacing: '1px'
                    }}>
                        {branding.tagline}
                    </p>
                </div>

                {/* Form Section */}
                <div style={{
                    padding: '2rem'
                }}>
                    <h2 style={{
                        margin: '0 0 1.5rem 0',
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)'
                    }}>
                        {t('auth.login.welcomeBack')}
                    </h2>

                    <form onSubmit={handleLogin}>
                        {!requires2FA && (<>
                        {/* Username Field */}
                        <div style={{ marginBottom: '1.25rem' }}>
                            <MMInput
                                type="text"
                                label={t('auth.login.username')}
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                placeholder={t('auth.login.usernamePlaceholder')}
                                icon={User}
                                autoComplete="off"
                                required
                            />
                        </div>

                        {/* Password Field */}
                        <div style={{ marginBottom: '1.25rem' }}>
                            <MMInput
                                type="password"
                                label={t('auth.login.password')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t('auth.login.passwordPlaceholder')}
                                icon={Lock}
                                autoComplete="new-password"
                                required
                            />
                        </div>

                        {/* Forgot Password Link */}
                        <div style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            marginBottom: '1.5rem'
                        }}>
                            <Link
                                to="/forgot-password"
                                style={{
                                    color: 'var(--primary)',
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                    fontWeight: '500',
                                    transition: 'color 150ms'
                                }}
                                onMouseEnter={(e) => e.target.style.color = 'var(--primary-light)'}
                                onMouseLeave={(e) => e.target.style.color = 'var(--primary)'}
                            >
                                {t('auth.login.forgotLink')}
                            </Link>
                        </div>
                        </>)}

                        {/* Two-Factor Code Field */}
                        {requires2FA && (
                            <div style={{ marginBottom: '1.5rem' }}>
                                <MMInput
                                    type="text"
                                    inputMode="numeric"
                                    label={t('auth.login.twoFactorCode')}
                                    value={twoFactorToken}
                                    onChange={(e) => setTwoFactorToken(e.target.value)}
                                    placeholder={t('auth.login.twoFactorPlaceholder')}
                                    icon={ShieldCheck}
                                    autoComplete="one-time-code"
                                    autoFocus
                                    required
                                    style={{ letterSpacing: '2px' }}
                                />
                                <p style={{ margin: '0.5rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {t('auth.login.twoFactorHint')}
                                </p>
                            </div>
                        )}

                        {/* Login Button */}
                        <MMButton
                            type="submit"
                            variant="gold"
                            size="lg"
                            isLoading={loading}
                            style={{ width: '100%' }}
                        >
                            {loading ? t('auth.login.loggingIn') : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    {requires2FA ? t('auth.login.verifyCode') : t('auth.login.submit')}
                                    <ArrowRight size={20} />
                                </span>
                            )}
                        </MMButton>
                    </form>
                </div>

                {/* Footer */}
                <div style={{
                    padding: '1.5rem 2rem',
                    textAlign: 'center',
                    borderTop: '1px solid var(--border)'
                }}>
                    <p style={{
                        margin: '0 0 0.75rem 0',
                        fontSize: '0.875rem',
                        color: 'var(--text-muted)'
                    }}>
                        {t('auth.noAccount')}{' '}
                        <Link
                            to="/signup"
                            style={{
                                color: 'var(--primary)',
                                textDecoration: 'none',
                                fontWeight: '600'
                            }}
                            onMouseEnter={(e) => e.target.style.color = 'var(--primary-light)'}
                            onMouseLeave={(e) => e.target.style.color = 'var(--primary)'}
                        >
                            {t('auth.signUp')}
                        </Link>
                    </p>
                    <p style={{
                        margin: 0,
                        fontSize: '0.75rem',
                        color: 'var(--text-muted)',
                        opacity: 0.6
                    }}>
                        {t('auth.login.version')}
                    </p>
                </div>
            </div>
        </div>
    );
};

export default LoginScreen;
