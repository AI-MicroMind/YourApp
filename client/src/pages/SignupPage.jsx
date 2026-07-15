import React, { useState } from 'react';
import { useNavigate, Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { register } from '../services/organizationService';
import { useToast } from '../contexts/ToastContext';
import { User, Lock, Mail, Building2, ArrowRight, Crown, Sparkles, Check, Phone, Users } from 'lucide-react';
import { MMButton, MMInput } from '../sdk';
import { branding } from '../config/branding';

// ─── Plan display config (mirrors server/src/config/planConfig.js) ──────────
// Names, prices and features are i18n keys resolved with t() at render time.
const PLAN_DISPLAY = {
    FREE: {
        nameKey: 'auth.signup.planFree',
        priceKey: 'auth.signup.planPriceFree',
        badgeKey: null,
        color: 'var(--text-muted)',
        featureKeys: [
            'auth.signup.featMembers3',
            'auth.signup.featStorage1',
            'auth.signup.featCopilots1'
        ]
    },
    STARTER: {
        nameKey: 'auth.signup.planStarter',
        priceKey: 'auth.signup.planPriceFree',
        badgeKey: null,
        color: 'var(--success-color)',
        featureKeys: [
            'auth.signup.featMembers5',
            'auth.signup.featStorage5',
            'auth.signup.featCopilots2'
        ]
    },
    PRO: {
        nameKey: 'auth.signup.planPro',
        priceKey: 'auth.signup.planPricePro',
        badgeKey: 'auth.signup.badgePopular',
        color: 'var(--primary)',
        featureKeys: [
            'auth.signup.featMembers25',
            'auth.signup.featStorage50',
            'auth.signup.featCopilots10',
            'auth.signup.featIntegrations'
        ]
    },
    ENTERPRISE: {
        nameKey: 'auth.signup.planEnterprise',
        priceKey: 'auth.signup.planPriceEnterprise',
        badgeKey: 'auth.signup.badgeFullPower',
        color: 'var(--accent-color)',
        featureKeys: [
            'auth.signup.featUnlimited',
            'auth.signup.featManager',
            'auth.signup.featSla'
        ]
    }
};

// ─── Styles ──────────────────────────────────────────────────────────────────
const inputStyle = {
    width: '100%',
    padding: '12px 14px 12px 44px',
    borderRadius: '8px',
    border: '1px solid var(--border)',
    backgroundColor: 'var(--bg-input)',
    color: 'var(--text-primary)',
    fontSize: '0.95rem',
    outline: 'none',
    boxSizing: 'border-box',
    transition: 'border-color 150ms cubic-bezier(0.4, 0, 0.2, 1)'
};

const labelStyle = {
    display: 'block',
    marginBottom: '0.5rem',
    fontSize: '0.875rem',
    fontWeight: '600',
    color: 'var(--text-muted)'
};

const iconStyle = {
    position: 'absolute',
    left: '14px',
    top: '50%',
    transform: 'translateY(-50%)',
    pointerEvents: 'none'
};

const SignupPage = () => {
    const { t } = useTranslation();
    const { showToast } = useToast();
    const [searchParams] = useSearchParams();
    const planParam = (searchParams.get('plan') || 'FREE').toUpperCase();
    const selectedPlan = PLAN_DISPLAY[planParam] ? planParam : 'FREE';
    const planInfo = PLAN_DISPLAY[selectedPlan];
    const isPaidPlan = selectedPlan === 'PRO' || selectedPlan === 'ENTERPRISE';

    const [form, setForm] = useState({
        displayName: '',
        email: '',
        password: '',
        confirmPassword: '',
        organizationName: '',
        companySize: '',
        phone: ''
    });
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleChange = (field) => (e) => {
        setForm(prev => ({ ...prev, [field]: e.target.value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        // Validation (server enforces min 8 + uppercase + lowercase + number)
        if (form.password !== form.confirmPassword) {
            showToast(t('auth.signup.passwordMismatch'), 'error');
            return;
        }
        if (form.password.length < 8) {
            showToast(t('auth.signup.passwordTooShort'), 'error');
            return;
        }

        setLoading(true);
        try {
            const payload = {
                displayName: form.displayName,
                email: form.email,
                password: form.password,
                organizationName: form.organizationName,
                plan: selectedPlan
            };

            // Include optional fields for paid plans
            if (isPaidPlan) {
                if (form.companySize) payload.companySize = form.companySize;
                if (form.phone) payload.phone = form.phone;
            }

            const response = await register(payload);

            if (response.data.token) {
                localStorage.setItem('token', response.data.token);
                localStorage.setItem('user', JSON.stringify(response.data.user));
                navigate('/');
            }
        } catch (err) {
            const msg = err.response?.data?.message || err.response?.data?.error || t('auth.signup.failed');
            showToast(msg, 'error');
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

                {/* Plan Summary Card (shown when plan !== FREE) */}
                {selectedPlan !== 'FREE' && (
                    <div style={{
                        margin: '1.5rem 2rem 0',
                        padding: '16px 20px',
                        borderRadius: '10px',
                        border: `1px solid color-mix(in srgb, ${planInfo.color} 20%, transparent)`,
                        background: `linear-gradient(135deg, color-mix(in srgb, ${planInfo.color} 3%, transparent) 0%, transparent 100%)`,
                        position: 'relative',
                        overflow: 'hidden'
                    }}>
                        {/* Badge */}
                        {planInfo.badgeKey && (
                            <span style={{
                                position: 'absolute',
                                top: '12px',
                                right: '12px',
                                fontSize: '10px',
                                fontWeight: '700',
                                color: planInfo.color,
                                textTransform: 'uppercase',
                                letterSpacing: '0.5px',
                                padding: '2px 8px',
                                borderRadius: '4px',
                                backgroundColor: `color-mix(in srgb, ${planInfo.color} 8%, transparent)`,
                                border: `1px solid color-mix(in srgb, ${planInfo.color} 19%, transparent)`
                            }}>
                                {t(planInfo.badgeKey)}
                            </span>
                        )}

                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '8px' }}>
                            <Crown size={18} color={planInfo.color} />
                            <span style={{
                                fontSize: '1rem',
                                fontWeight: '700',
                                color: 'var(--text-primary)'
                            }}>
                                {t('auth.signup.planTitle', { name: t(planInfo.nameKey) })}
                            </span>
                            <span style={{
                                fontSize: '0.85rem',
                                fontWeight: '600',
                                color: planInfo.color,
                                marginLeft: 'auto'
                            }}>
                                {t(planInfo.priceKey)}
                            </span>
                        </div>

                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px 12px' }}>
                            {planInfo.featureKeys.map((featKey) => (
                                <span key={featKey} style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '4px',
                                    fontSize: '12px',
                                    color: 'var(--text-muted)'
                                }}>
                                    <Check size={12} color={planInfo.color} />
                                    {t(featKey)}
                                </span>
                            ))}
                        </div>

                        {isPaidPlan && (
                            <div style={{
                                marginTop: '10px',
                                padding: '8px 12px',
                                borderRadius: '6px',
                                backgroundColor: 'rgba(var(--primary-rgb), 0.06)',
                                border: '1px solid rgba(var(--primary-rgb), 0.12)',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px'
                            }}>
                                <Sparkles size={13} color="var(--primary)" />
                                <span style={{ fontSize: '11.5px', color: 'var(--text-muted)', lineHeight: 1.4 }}>
                                    {t('auth.signup.trialNotice')}
                                </span>
                            </div>
                        )}
                    </div>
                )}

                {/* Form */}
                <div style={{ padding: '2rem' }}>
                    <h2 style={{
                        margin: '0 0 1.5rem 0',
                        fontSize: '1.25rem',
                        fontWeight: '600',
                        color: 'var(--text-primary)'
                    }}>
                        {isPaidPlan ? t('auth.signup.requestAccess') : t('auth.signup.title')}
                    </h2>

                    <form onSubmit={handleSubmit}>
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

                        {/* Email */}
                        <div style={{ marginBottom: '1rem' }}>
                            <MMInput
                                type="email"
                                label={t('auth.signup.email')}
                                value={form.email}
                                onChange={handleChange('email')}
                                placeholder={t('auth.signup.emailPlaceholder')}
                                icon={Mail}
                                autoComplete="email"
                                required
                            />
                        </div>

                        {/* Organization Name */}
                        <div style={{ marginBottom: '1rem' }}>
                            <MMInput
                                type="text"
                                label={t('auth.signup.orgName')}
                                value={form.organizationName}
                                onChange={handleChange('organizationName')}
                                placeholder={t('auth.signup.orgNamePlaceholder')}
                                icon={Building2}
                                autoComplete="organization"
                                required
                            />
                        </div>

                        {/* Paid plan extra fields */}
                        {isPaidPlan && (
                            <>
                                {/* Company Size */}
                                <div style={{ marginBottom: '1rem' }}>
                                    <label style={labelStyle}>{t('auth.signup.companySize')} <span style={{ fontWeight: '400', color: 'var(--text-dim)' }}>{t('auth.signup.optional')}</span></label>
                                    <div style={{ position: 'relative' }}>
                                        <Users size={18} color="var(--text-muted)" style={iconStyle} />
                                        <select
                                            value={form.companySize}
                                            onChange={handleChange('companySize')}
                                            style={{
                                                ...inputStyle,
                                                paddingRight: '14px',
                                                appearance: 'auto'
                                            }}
                                        >
                                            <option value="">{t('auth.signup.companySizePlaceholder')}</option>
                                            <option value="1-10">{t('auth.signup.size1to10')}</option>
                                            <option value="11-50">{t('auth.signup.size11to50')}</option>
                                            <option value="51-200">{t('auth.signup.size51to200')}</option>
                                            <option value="201-500">{t('auth.signup.size201to500')}</option>
                                            <option value="500+">{t('auth.signup.size500plus')}</option>
                                        </select>
                                    </div>
                                </div>

                                {/* Phone */}
                                <div style={{ marginBottom: '1rem' }}>
                                    <MMInput
                                        type="tel"
                                        label={<>{t('auth.signup.phone')} <span style={{ fontWeight: '400', color: 'var(--text-dim)' }}>{t('auth.signup.optional')}</span></>}
                                        value={form.phone}
                                        onChange={handleChange('phone')}
                                        placeholder={t('auth.signup.phonePlaceholder')}
                                        icon={Phone}
                                        autoComplete="tel"
                                    />
                                </div>
                            </>
                        )}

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
                            isLoading={loading}
                            style={{ width: '100%' }}
                        >
                            {loading
                                ? (isPaidPlan ? t('auth.signup.submittingRequest') : t('auth.signup.creating'))
                                : (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                                        {isPaidPlan ? t('auth.signup.requestAccess') : t('auth.signup.submit')}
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
            </div>
        </div>
    );
};

export default SignupPage;
