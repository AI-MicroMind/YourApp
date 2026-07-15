import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { validateInvite, acceptInvite } from '../services/organizationService';
import { useToast } from '../contexts/ToastContext';
import { User, Lock, Mail, Shield, ArrowRight, AlertCircle, CheckCircle2 } from 'lucide-react';
import { MMButton, MMInput, MMSpinner } from '../sdk';
import { branding } from '../config/branding';

const roleKeys = {
    OWNER: 'settings.roles.owner',
    ADMIN: 'settings.roles.admin',
    MEMBER: 'settings.roles.member',
    VIEWER: 'settings.roles.viewer'
};

const InviteAcceptPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { t } = useTranslation();

    const [invite, setInvite] = useState(null); // { organizationName, role, email }
    const [status, setStatus] = useState('loading'); // loading | valid | expired | error
    const [form, setForm] = useState({ displayName: '', password: '', confirmPassword: '' });
    const [submitting, setSubmitting] = useState(false);

    // Validate token on load
    useEffect(() => {
        const validateToken = async () => {
            try {
                const response = await validateInvite(token);
                setInvite(response.data);
                setStatus('valid');
            } catch (err) {
                const code = err.response?.status;
                if (code === 410 || code === 404) {
                    setStatus('expired');
                } else {
                    setStatus('error');
                }
            }
        };
        validateToken();
    }, [token]);

    const handleChange = (field) => (e) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (form.password !== form.confirmPassword) {
            showToast(t('auth.signup.passwordMismatch'), 'error');
            return;
        }
        if (form.password.length < 8) {
            showToast(t('auth.signup.passwordTooShort'), 'error');
            return;
        }

        setSubmitting(true);
        try {
            const response = await acceptInvite({
                token,
                displayName: form.displayName,
                password: form.password
            });

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                navigate('/');
            }
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.error || t('auth.invite.failed');
            showToast(msg, 'error');
        } finally {
            setSubmitting(false);
        }
    };

    // --- Render States ---

    const renderCard = (content) => (
        <div style={{
            minHeight: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: 'var(--bg-page)',
            padding: '2rem'
        }}>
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
                {content}
            </div>
        </div>
    );

    // Loading state
    if (status === 'loading') {
        return renderCard(
            <div style={{ padding: '3rem 2rem', textAlign: 'center' }}>
                <MMSpinner size="md" label={t('auth.invite.validating')} />
            </div>
        );
    }

    // Expired / Invalid
    if (status === 'expired' || status === 'error') {
        return renderCard(
            <div style={{ padding: '2.5rem 2rem', textAlign: 'center' }}>
                <AlertCircle size={48} color="var(--danger-color)" style={{ marginBottom: '1rem' }} />
                <h2 style={{
                    margin: '0 0 0.75rem 0',
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: 'var(--text-primary)'
                }}>
                    {status === 'expired' ? t('auth.invite.expired') : t('auth.invite.invalid')}
                </h2>
                <p style={{
                    margin: '0 0 1.5rem 0',
                    fontSize: '0.9rem',
                    color: 'var(--text-muted)',
                    lineHeight: '1.5'
                }}>
                    {status === 'expired'
                        ? t('auth.invite.expiredDescription')
                        : t('auth.invite.invalidDescription')}
                </p>
                <Link
                    to="/login"
                    style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '8px',
                        padding: '12px 24px',
                        borderRadius: '8px',
                        backgroundColor: 'var(--primary)',
                        color: 'var(--on-primary)',
                        textDecoration: 'none',
                        fontWeight: '600',
                        fontSize: '0.95rem',
                        transition: 'background-color 150ms'
                    }}
                    onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--primary-light)'}
                    onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--primary)'}
                >
                    {t('auth.invite.goToLogin')}
                    <ArrowRight size={18} />
                </Link>
            </div>
        );
    }

    // Valid invitation — show registration form
    return renderCard(
        <>
            {/* Invitation Info Banner */}
            <div style={{
                padding: '1rem 2rem',
                backgroundColor: 'rgba(var(--primary-rgb), 0.08)',
                borderBottom: '1px solid var(--border)',
                display: 'flex',
                alignItems: 'center',
                gap: '12px'
            }}>
                <CheckCircle2 size={20} color="var(--primary)" style={{ flexShrink: 0 }} />
                <div>
                    <div style={{
                        fontSize: '0.9rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)',
                        marginBottom: '2px'
                    }}>
                        {t('auth.invite.joinedTo')} <span style={{ color: 'var(--primary)' }}>{invite?.organizationName}</span>
                    </div>
                    <div style={{
                        fontSize: '0.8rem',
                        color: 'var(--text-muted)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        <Shield size={12} />
                        {t('auth.invite.role')}: {roleKeys[invite?.role] ? t(roleKeys[invite?.role]) : invite?.role}
                    </div>
                </div>
            </div>

            {/* Registration Form */}
            <div style={{ padding: '2rem' }}>
                <h2 style={{
                    margin: '0 0 0.25rem 0',
                    fontSize: '1.25rem',
                    fontWeight: '600',
                    color: 'var(--text-primary)'
                }}>
                    {t('auth.invite.completeRegistration')}
                </h2>
                <p style={{
                    margin: '0 0 1.5rem 0',
                    fontSize: '0.85rem',
                    color: 'var(--text-muted)'
                }}>
                    {t('auth.invite.createAccount')}
                </p>

                <form onSubmit={handleSubmit}>
                    {/* Email (read-only from invitation) */}
                    <div style={{ marginBottom: '1rem' }}>
                        <MMInput
                            type="email"
                            label={t('auth.signup.email')}
                            value={invite?.email || ''}
                            icon={Mail}
                            disabled
                        />
                    </div>

                    {/* Full Name */}
                    <div style={{ marginBottom: '1rem' }}>
                        <MMInput
                            type="text"
                            label={t('auth.signup.fullName')}
                            value={form.displayName}
                            onChange={handleChange('displayName')}
                            placeholder={t('auth.signup.fullNamePlaceholder')}
                            icon={User}
                            autoComplete="name"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div style={{ marginBottom: '1rem' }}>
                        <MMInput
                            type="password"
                            label={t('auth.signup.password')}
                            value={form.password}
                            onChange={handleChange('password')}
                            placeholder={t('auth.signup.passwordPlaceholder')}
                            icon={Lock}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    {/* Confirm Password */}
                    <div style={{ marginBottom: '1.25rem' }}>
                        <MMInput
                            type="password"
                            label={t('auth.signup.confirmPassword')}
                            value={form.confirmPassword}
                            onChange={handleChange('confirmPassword')}
                            placeholder={t('auth.signup.confirmPasswordPlaceholder')}
                            icon={Lock}
                            autoComplete="new-password"
                            required
                        />
                    </div>

                    {/* Submit */}
                    <MMButton
                        type="submit"
                        variant="gold"
                        size="lg"
                        isLoading={submitting}
                        style={{ width: '100%' }}
                    >
                        {submitting ? t('auth.invite.joining') : (
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                {t('auth.invite.joinTeam')}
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
                fontSize: '0.875rem',
                color: 'var(--text-muted)',
                borderTop: '1px solid var(--border)'
            }}>
                {t('auth.signup.alreadyHaveAccount')}{' '}
                <Link
                    to="/login"
                    style={{
                        color: 'var(--primary)',
                        textDecoration: 'none',
                        fontWeight: '600'
                    }}
                    onMouseEnter={(e) => e.target.style.color = 'var(--primary-light)'}
                    onMouseLeave={(e) => e.target.style.color = 'var(--primary)'}
                >
                    {t('auth.signup.signIn')}
                </Link>
            </div>
        </>
    );
};

export default InviteAcceptPage;
