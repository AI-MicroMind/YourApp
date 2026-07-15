import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation, Trans } from 'react-i18next';
import { Mail, ArrowRight, ArrowLeft, CheckCircle } from 'lucide-react';
import { forgotPassword } from '../services/organizationService';
import { useToast } from '../contexts/ToastContext';
import { MMButton, MMInput } from '../sdk';

const ForgotPasswordPage = () => {
    const { t } = useTranslation();
    const { showToast } = useToast();
    const [email, setEmail] = useState('');
    const [loading, setLoading] = useState(false);
    const [submitted, setSubmitted] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Client-side email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email.trim()) {
            showToast(t('auth.forgot.emailRequired'), 'error');
            return;
        }
        if (!emailRegex.test(email.trim())) {
            showToast(t('auth.forgot.emailInvalid'), 'error');
            return;
        }

        setLoading(true);
        try {
            await forgotPassword(email.trim().toLowerCase());
            setSubmitted(true);
        } catch (err) {
            // The backend always returns success, so this would be a network error
            showToast(t('auth.forgot.networkError'), 'error');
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
            background: 'var(--bg-page)',
            fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif",
            padding: '2rem'
        }}>
            <div style={{
                width: '100%',
                maxWidth: '440px',
                backgroundColor: 'var(--bg-surface)',
                border: '1px solid var(--border)',
                borderRadius: '16px',
                padding: '40px',
                boxShadow: '0 32px 64px rgba(0, 0, 0, 0.5)'
            }}>
                {/* Header */}
                <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'rgba(var(--primary-rgb), 0.1)',
                        border: '2px solid rgba(var(--primary-rgb), 0.2)',
                        marginBottom: '1rem'
                    }}>
                        <Mail size={24} color="var(--primary)" />
                    </div>
                    <h1 style={{
                        margin: '0 0 0.5rem',
                        fontSize: '1.5rem',
                        fontWeight: '700',
                        color: 'var(--text-primary)'
                    }}>
                        {submitted ? t('auth.forgot.checkEmail') : t('auth.forgot.title')}
                    </h1>
                    <p style={{
                        margin: 0,
                        fontSize: '0.9rem',
                        color: 'var(--text-muted)',
                        lineHeight: '1.5'
                    }}>
                        {submitted
                            ? t('auth.forgot.sentDescription')
                            : t('auth.forgot.description')
                        }
                    </p>
                </div>

                {submitted ? (
                    /* Success State */
                    <div>
                        <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '12px',
                            padding: '16px',
                            backgroundColor: 'rgba(var(--success-rgb), 0.08)',
                            border: '1px solid rgba(var(--success-rgb), 0.2)',
                            borderRadius: '10px',
                            marginBottom: '1.5rem'
                        }}>
                            <CheckCircle size={20} color="var(--success-color)" style={{ flexShrink: 0 }} />
                            <p style={{
                                margin: 0,
                                fontSize: '0.85rem',
                                color: 'var(--text-secondary)',
                                lineHeight: '1.5'
                            }}>
                                <Trans i18nKey="auth.forgot.expiryNote">
                                    The link will expire in <strong style={{ color: 'var(--primary)' }}>1 hour</strong>. Check your spam folder if you don't see it.
                                </Trans>
                            </p>
                        </div>

                        <Link
                            to="/login"
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                gap: '8px',
                                width: '100%',
                                padding: '12px',
                                borderRadius: '10px',
                                background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
                                color: 'var(--on-primary)',
                                fontSize: '0.95rem',
                                fontWeight: '600',
                                textDecoration: 'none',
                                cursor: 'pointer',
                                transition: 'opacity 150ms'
                            }}
                        >
                            <ArrowLeft size={16} />
                            {t('auth.forgot.backToLogin')}
                        </Link>
                    </div>
                ) : (
                    /* Form State */
                    <form onSubmit={handleSubmit}>
                        {/* Email */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <MMInput
                                type="email"
                                label={t('auth.signup.email')}
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder={t('auth.signup.emailPlaceholder')}
                                icon={Mail}
                                required
                                autoFocus
                                autoComplete="email"
                            />
                        </div>

                        {/* Submit */}
                        <MMButton
                            type="submit"
                            variant="gold"
                            size="lg"
                            isLoading={loading}
                            style={{ width: '100%', marginBottom: '1rem' }}
                        >
                            {loading ? t('auth.forgot.sending') : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    {t('auth.forgot.submit')}
                                    <ArrowRight size={16} />
                                </span>
                            )}
                        </MMButton>

                        {/* Back to login */}
                        <div style={{ textAlign: 'center' }}>
                            <Link
                                to="/login"
                                style={{
                                    color: 'var(--primary)',
                                    fontSize: '0.85rem',
                                    textDecoration: 'none',
                                    fontWeight: '500'
                                }}
                            >
                                ← {t('auth.forgot.backToLogin')}
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ForgotPasswordPage;
