import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, Eye, EyeOff, ArrowRight, CheckCircle, AlertTriangle, Shield } from 'lucide-react';
import { validateResetToken, resetPassword } from '../services/organizationService';
import { useToast } from '../contexts/ToastContext';
import { MMButton, MMInput, MMSpinner } from '../sdk';

// Overlays the show/hide toggle on the MMInput field (label 16px + gap 6px + input ≈40px)
const eyeButtonStyle = {
    position: 'absolute',
    right: '12px',
    top: '30px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    padding: '4px',
    display: 'flex'
};

const ResetPasswordPage = () => {
    const { token } = useParams();
    const navigate = useNavigate();
    const { showToast } = useToast();
    const { t } = useTranslation();

    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    // Token validation state
    const [validating, setValidating] = useState(true);
    const [tokenValid, setTokenValid] = useState(false);
    const [tokenError, setTokenError] = useState('');
    const [maskedEmail, setMaskedEmail] = useState('');

    // Password strength indicators
    const checks = {
        length: password.length >= 8,
        uppercase: /[A-Z]/.test(password),
        lowercase: /[a-z]/.test(password),
        number: /[0-9]/.test(password)
    };
    const allValid = Object.values(checks).every(Boolean);

    // Validate token on mount
    useEffect(() => {
        const validate = async () => {
            if (!token) {
                setTokenError(t('auth.reset.noToken'));
                setValidating(false);
                return;
            }
            try {
                const result = await validateResetToken(token);
                if (result.valid) {
                    setTokenValid(true);
                    setMaskedEmail(result.email || '');
                } else {
                    setTokenError(result.error || t('auth.reset.invalidLink'));
                }
            } catch (err) {
                const msg = err.response?.data?.message || err.response?.data?.error || t('auth.reset.invalidOrExpired');
                setTokenError(msg);
            } finally {
                setValidating(false);
            }
        };
        validate();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [token]);

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validate all password requirements
        if (!allValid) {
            showToast(t('auth.reset.meetRequirements'), 'error');
            return;
        }

        // Confirm match
        if (password !== confirmPassword) {
            showToast(t('auth.reset.passwordMismatch'), 'error');
            return;
        }

        setLoading(true);
        try {
            await resetPassword(token, password);
            setSuccess(true);
            // Auto-redirect after 3 seconds
            setTimeout(() => navigate('/login', { state: { passwordReset: true } }), 3000);
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.error || t('auth.reset.failed');
            showToast(msg, 'error');
        } finally {
            setLoading(false);
        }
    };

    // ── Loading state ──
    if (validating) {
        return (
            <div style={{
                minHeight: '100vh',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: 'var(--bg-page)',
                fontFamily: "'Inter', 'Segoe UI', Arial, sans-serif"
            }}>
                <MMSpinner size="md" label={t('auth.reset.validating')} />
            </div>
        );
    }

    // ── Invalid token state ──
    if (!tokenValid) {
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
                    textAlign: 'center',
                    boxShadow: '0 32px 64px rgba(0, 0, 0, 0.5)'
                }}>
                    <div style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: '56px',
                        height: '56px',
                        borderRadius: '50%',
                        background: 'rgba(var(--danger-rgb), 0.1)',
                        border: '2px solid rgba(var(--danger-rgb), 0.2)',
                        marginBottom: '1rem'
                    }}>
                        <AlertTriangle size={24} color="var(--danger-color)" />
                    </div>
                    <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {t('auth.reset.invalidTitle')}
                    </h1>
                    <p style={{ margin: '0 0 1.5rem', fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                        {tokenError}
                    </p>
                    <Link
                        to="/forgot-password"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '8px',
                            padding: '12px 24px',
                            borderRadius: '10px',
                            background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-light) 100%)',
                            color: 'var(--on-primary)',
                            fontSize: '0.95rem',
                            fontWeight: '600',
                            textDecoration: 'none'
                        }}
                    >
                        {t('auth.reset.requestNew')} <ArrowRight size={16} />
                    </Link>
                    <div style={{ marginTop: '1rem' }}>
                        <Link to="/login" style={{ color: 'var(--primary)', fontSize: '0.85rem', textDecoration: 'none' }}>
                            ← {t('auth.forgot.backToLogin')}
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    // ── Main form / success ──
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
                        background: success ? 'rgba(var(--success-rgb), 0.1)' : 'rgba(var(--primary-rgb), 0.1)',
                        border: `2px solid ${success ? 'rgba(var(--success-rgb), 0.2)' : 'rgba(var(--primary-rgb), 0.2)'}`,
                        marginBottom: '1rem'
                    }}>
                        {success
                            ? <CheckCircle size={24} color="var(--success-color)" />
                            : <Shield size={24} color="var(--primary)" />
                        }
                    </div>
                    <h1 style={{ margin: '0 0 0.5rem', fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-primary)' }}>
                        {success ? t('auth.reset.successTitle') : t('auth.reset.title')}
                    </h1>
                    <p style={{ margin: 0, fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>
                        {success
                            ? t('auth.reset.successDescription')
                            : maskedEmail
                                ? t('auth.reset.resettingFor', { email: maskedEmail })
                                : t('auth.reset.description')
                        }
                    </p>
                </div>

                {success ? (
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
                            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--text-secondary)', lineHeight: '1.5' }}>
                                {t('auth.reset.successNote')}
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
                                boxSizing: 'border-box'
                            }}
                        >
                            {t('auth.invite.goToLogin')} <ArrowRight size={16} />
                        </Link>
                    </div>
                ) : (
                    /* Form */
                    <form onSubmit={handleSubmit}>
                        {/* New Password */}
                        <div style={{ marginBottom: '1rem', position: 'relative' }}>
                            <MMInput
                                type={showPassword ? 'text' : 'password'}
                                label={t('auth.reset.newPassword')}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder={t('auth.reset.newPasswordPlaceholder')}
                                icon={Lock}
                                required
                                autoFocus
                                autoComplete="new-password"
                                style={{ paddingRight: '44px' }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                style={eyeButtonStyle}
                            >
                                {showPassword
                                    ? <EyeOff size={16} color="var(--text-muted)" />
                                    : <Eye size={16} color="var(--text-muted)" />
                                }
                            </button>
                        </div>

                        {/* Password Requirements */}
                        {password.length > 0 && (
                            <div style={{
                                display: 'grid',
                                gridTemplateColumns: '1fr 1fr',
                                gap: '6px',
                                marginBottom: '1rem',
                                padding: '12px 16px',
                                backgroundColor: 'rgba(var(--primary-rgb), 0.04)',
                                border: '1px solid rgba(var(--primary-rgb), 0.08)',
                                borderRadius: '8px'
                            }}>
                                {[
                                    { key: 'length', label: t('auth.reset.reqLength') },
                                    { key: 'uppercase', label: t('auth.reset.reqUppercase') },
                                    { key: 'lowercase', label: t('auth.reset.reqLowercase') },
                                    { key: 'number', label: t('auth.reset.reqNumber') }
                                ].map(({ key, label }) => (
                                    <div key={key} style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '0.75rem',
                                        color: checks[key] ? 'var(--success-color)' : 'var(--text-muted)'
                                    }}>
                                        <span style={{ fontSize: '0.7rem' }}>{checks[key] ? '✓' : '○'}</span>
                                        {label}
                                    </div>
                                ))}
                            </div>
                        )}

                        {/* Confirm Password */}
                        <div style={{ marginBottom: '1.5rem' }}>
                            <div style={{ position: 'relative' }}>
                                <MMInput
                                    type={showConfirm ? 'text' : 'password'}
                                    label={t('auth.signup.confirmPassword')}
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    placeholder={t('auth.reset.confirmPlaceholder')}
                                    icon={Lock}
                                    required
                                    autoComplete="new-password"
                                    style={{
                                        paddingRight: '44px',
                                        borderColor: confirmPassword && confirmPassword !== password
                                            ? 'rgba(var(--danger-rgb), 0.5)'
                                            : confirmPassword && confirmPassword === password
                                                ? 'rgba(var(--success-rgb), 0.5)'
                                                : undefined
                                    }}
                                />
                                <button
                                    type="button"
                                    onClick={() => setShowConfirm(!showConfirm)}
                                    style={eyeButtonStyle}
                                >
                                    {showConfirm
                                        ? <EyeOff size={16} color="var(--text-muted)" />
                                        : <Eye size={16} color="var(--text-muted)" />
                                    }
                                </button>
                            </div>
                            {confirmPassword && confirmPassword !== password && (
                                <p style={{ margin: '6px 0 0', fontSize: '0.75rem', color: 'var(--danger-color)' }}>
                                    {t('auth.reset.passwordMismatch')}
                                </p>
                            )}
                        </div>

                        {/* Submit */}
                        <MMButton
                            type="submit"
                            variant="gold"
                            size="lg"
                            isLoading={loading}
                            disabled={!allValid || password !== confirmPassword}
                            style={{ width: '100%', marginBottom: '1rem' }}
                        >
                            {loading ? t('auth.reset.resetting') : (
                                <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                    {t('auth.reset.submit')}
                                    <ArrowRight size={16} />
                                </span>
                            )}
                        </MMButton>

                        <div style={{ textAlign: 'center' }}>
                            <Link to="/login" style={{ color: 'var(--primary)', fontSize: '0.85rem', textDecoration: 'none' }}>
                                ← {t('auth.forgot.backToLogin')}
                            </Link>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
};

export default ResetPasswordPage;
