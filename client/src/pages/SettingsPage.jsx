import { useState, useEffect, useCallback, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import api from '../services/api';
import authService from '../services/authService';
import { useToast } from '../contexts/ToastContext';
import { useTheme } from '../contexts/ThemeContext';
import {
    getOrganization as fetchOrg,
    updateOrganization,
    getOrganizationMembers,
    inviteMember,
    getInvitations as fetchInvitations,
    revokeInvitation,
    updateMemberRole,
    removeMember as removeOrgMember,
    createMember,
    updateMember,
    resetMemberPassword,
    setMemberStatus,
    toggleMember2FA,
    getSubscription as fetchSubscription
} from '../services/organizationService';
import {
    User, Mail, Phone, Globe, Moon, Sun, Bell, Shield, Key, Camera,
    Building2, Users, CreditCard, Crown, Copy, Check, X, Search, Plus,
    Pencil, KeyRound, Power, UserPlus, Trash2, Zap
} from 'lucide-react';
import { MMModal, MMButton } from '../sdk';
import ThemePicker from '../components/ThemePicker';
import './SettingsPage.css';

const TABS = [
    { id: 'profile', key: 'profile', icon: User },
    { id: 'appearance', key: 'appearance', icon: Globe },
    { id: 'organization', key: 'organization', icon: Building2 },
    { id: 'team', key: 'team', icon: Users },
    { id: 'subscription', key: 'subscription', icon: CreditCard }
];

const ROLE_LABELS = { OWNER: 'Owner', ADMIN: 'Admin', MEMBER: 'Member', VIEWER: 'Viewer' };

function SettingsPage() {
    const { t, i18n } = useTranslation();
    const { showToast, showConfirm } = useToast();
    const { mode, toggleMode } = useTheme();
    const [activeTab, setActiveTab] = useState('profile');

    // ─── Profile State ───
    const [settings, setSettings] = useState({
        displayName: '', email: '', phone: '', region: '',
        language: 'en', notifications: true,
        twoFactorEnabled: false, profilePictureUrl: null
    });
    const [savingProfile, setSavingProfile] = useState(false);
    const avatarInputRef = useRef(null);

    // ─── Security modals ───
    const [pwModal, setPwModal] = useState({ open: false, current: '', next: '', confirm: '', loading: false });
    const [twoFA, setTwoFA] = useState({ open: false, step: 'qr', qrCode: '', secret: '', code: '', password: '', loading: false });

    // ─── Organization State ───
    const [org, setOrg] = useState(null);
    const [orgForm, setOrgForm] = useState({ name: '' });
    const [orgLoading, setOrgLoading] = useState(false);
    const [userRole, setUserRole] = useState(null);

    // ─── Team State ───
    const [members, setMembers] = useState([]);
    const [invitations, setInvitations] = useState([]);
    const [inviteForm, setInviteForm] = useState({ email: '', role: 'MEMBER' });
    const [inviteLink, setInviteLink] = useState(null);
    const [linkCopied, setLinkCopied] = useState(false);
    const [teamLoading, setTeamLoading] = useState(false);
    const [filters, setFilters] = useState({ search: '', role: 'all', status: 'all' });
    const [createModal, setCreateModal] = useState(null);
    const [editModal, setEditModal] = useState(null);
    const [resetModal, setResetModal] = useState(null);

    // ─── Subscription State ───
    const [subscription, setSubscription] = useState(null);
    const [usage, setUsage] = useState(null);

    const currentUserId = (() => {
        const u = authService.getCurrentUser();
        return u?.id || null;
    })();

    // ─── Load Profile (localStorage first, then refresh from /auth/me) ───
    useEffect(() => {
        const user = authService.getCurrentUser();
        const language = localStorage.getItem('language') || 'en';
        if (user) {
            setSettings(prev => ({
                ...prev,
                displayName: user.displayName || user.name || '',
                email: user.email || '',
                phone: user.phone || '',
                region: user.region || '',
                twoFactorEnabled: !!user.twoFactorEnabled,
                profilePictureUrl: user.profilePictureUrl || null,
                language
            }));
        }
        api.get('/auth/me').then(({ data }) => {
            setSettings(prev => ({
                ...prev,
                displayName: data.displayName || prev.displayName,
                email: data.email || prev.email,
                phone: data.phone || '',
                region: data.region || '',
                twoFactorEnabled: !!data.twoFactorEnabled,
                profilePictureUrl: data.profilePictureUrl || null
            }));
        }).catch(() => { /* offline / unauth — keep localStorage values */ });
    }, []);

    // ─── Load Organization Data ───
    const loadOrganization = useCallback(async () => {
        try {
            const res = await fetchOrg();
            setOrg(res.data);
            setOrgForm({ name: res.data.name });
            setUserRole(res.data.userRole);
        } catch (err) { console.error('Failed to load organization:', err); }
    }, []);

    const loadMembers = useCallback(async () => {
        try {
            const res = await getOrganizationMembers();
            setMembers(res.data);
        } catch (err) { console.error('Failed to load members:', err); }
    }, []);

    const loadInvitations = useCallback(async () => {
        try {
            const res = await fetchInvitations();
            setInvitations(res.data);
        } catch (err) { console.error('Failed to load invitations:', err); }
    }, []);

    const loadSubscription = useCallback(async () => {
        try {
            const res = await fetchSubscription();
            setSubscription(res.data.subscription);
            setUsage(res.data.usage);
        } catch (err) { console.error('Failed to load subscription:', err); }
    }, []);

    useEffect(() => {
        if (activeTab === 'organization') loadOrganization();
        if (activeTab === 'team') { loadOrganization(); loadMembers(); loadInvitations(); }
        if (activeTab === 'subscription') loadSubscription();
    }, [activeTab, loadOrganization, loadMembers, loadInvitations, loadSubscription]);

    // ─── Derived ───
    const isAdmin = userRole === 'OWNER' || userRole === 'ADMIN';
    const isOwner = userRole === 'OWNER';

    // ─── Profile handlers ───
    const handleSaveProfile = async () => {
        setSavingProfile(true);
        try {
            await authService.updateProfile({
                displayName: settings.displayName,
                email: settings.email,
                phone: settings.phone
            });
            showToast(t('settings.profile.saved', 'Profile saved'), 'success');
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.profile.saveFailed', 'Failed to save profile'), 'error');
        } finally {
            setSavingProfile(false);
        }
    };

    const handleAvatarChange = async (e) => {
        const file = e.target.files?.[0];
        e.target.value = '';
        if (!file) return;
        if (file.size > 2 * 1024 * 1024) {
            return showToast(t('settings.profile.avatarTooLarge', 'Image must be under 2MB'), 'error');
        }
        if (!file.type.startsWith('image/')) {
            return showToast(t('settings.profile.avatarInvalid', 'Please choose an image file'), 'error');
        }
        try {
            const res = await authService.uploadProfilePicture(file);
            setSettings(prev => ({ ...prev, profilePictureUrl: res.profilePictureUrl }));
            showToast(t('settings.profile.avatarUpdated', 'Profile picture updated'), 'success');
        } catch (err) {
            showToast(err.response?.data?.message || err.response?.data?.error || t('settings.profile.avatarFailed', 'Upload failed'), 'error');
        }
    };

    const handleLanguageChange = (lang) => {
        setSettings(prev => ({ ...prev, language: lang }));
        localStorage.setItem('language', lang);
        i18n.changeLanguage(lang);
    };

    // ─── Change password ───
    const submitChangePassword = async () => {
        if (pwModal.next.length < 8) {
            return showToast(t('settings.password.tooShort', 'New password must be at least 8 characters'), 'error');
        }
        if (pwModal.next !== pwModal.confirm) {
            return showToast(t('settings.password.mismatch', 'Passwords do not match'), 'error');
        }
        setPwModal(p => ({ ...p, loading: true }));
        try {
            await authService.changePassword(pwModal.current, pwModal.next);
            showToast(t('settings.password.changed', 'Password changed successfully'), 'success');
            setPwModal({ open: false, current: '', next: '', confirm: '', loading: false });
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.password.failed', 'Failed to change password'), 'error');
            setPwModal(p => ({ ...p, loading: false }));
        }
    };

    // ─── 2FA ───
    const openEnable2FA = async () => {
        setTwoFA({ open: true, step: 'qr', qrCode: '', secret: '', code: '', password: '', loading: true });
        try {
            const res = await authService.enable2FA();
            setTwoFA(p => ({ ...p, qrCode: res.qrCode, secret: res.secret, loading: false }));
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.twoFactor.startFailed', 'Failed to start 2FA setup'), 'error');
            setTwoFA(p => ({ ...p, open: false, loading: false }));
        }
    };

    const submitVerify2FA = async () => {
        setTwoFA(p => ({ ...p, loading: true }));
        try {
            await authService.verify2FA(twoFA.code);
            setSettings(prev => ({ ...prev, twoFactorEnabled: true }));
            showToast(t('settings.twoFactor.enabled', 'Two-factor authentication enabled'), 'success');
            setTwoFA({ open: false, step: 'qr', qrCode: '', secret: '', code: '', password: '', loading: false });
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.twoFactor.invalidCode', 'Invalid code'), 'error');
            setTwoFA(p => ({ ...p, loading: false }));
        }
    };

    const submitDisable2FA = async () => {
        setTwoFA(p => ({ ...p, loading: true }));
        try {
            await authService.disable2FA(twoFA.password);
            setSettings(prev => ({ ...prev, twoFactorEnabled: false }));
            showToast(t('settings.twoFactor.disabled', 'Two-factor authentication disabled'), 'success');
            setTwoFA({ open: false, step: 'qr', qrCode: '', secret: '', code: '', password: '', loading: false });
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.twoFactor.disableFailed', 'Failed to disable 2FA'), 'error');
            setTwoFA(p => ({ ...p, loading: false }));
        }
    };

    // ─── Organization ───
    const handleSaveOrg = async () => {
        setOrgLoading(true);
        try {
            await updateOrganization({ name: orgForm.name });
            await loadOrganization();
            showToast(t('settings.organization.updated', 'Organization updated'), 'success');
        } catch (err) {
            showToast(err.response?.data?.error || t('common.failed', 'Failed to update'), 'error');
        } finally { setOrgLoading(false); }
    };

    // ─── Team / invitations ───
    const handleInvite = async () => {
        if (!inviteForm.email) return;
        setTeamLoading(true);
        try {
            const res = await inviteMember(inviteForm.email, inviteForm.role);
            setInviteLink(res.data.inviteLink);
            setInviteForm({ email: '', role: 'MEMBER' });
            loadInvitations();
        } catch (err) {
            showToast(err.response?.data?.error || err.response?.data?.message || t('settings.teamTab.inviteFailed', 'Failed to invite'), 'error');
        } finally { setTeamLoading(false); }
    };

    const handleCopyLink = () => {
        if (inviteLink) {
            navigator.clipboard.writeText(inviteLink);
            setLinkCopied(true);
            setTimeout(() => setLinkCopied(false), 2000);
        }
    };

    const handleChangeRole = async (memberId, newRole) => {
        try { await updateMemberRole(memberId, newRole); loadMembers(); }
        catch (err) { showToast(err.response?.data?.error || t('settings.userManagement.roleFailed', 'Failed to change role'), 'error'); }
    };

    const handleRemoveMember = (member) => {
        showConfirm(
            t('settings.teamTab.removeMember', { name: member.user.displayName, defaultValue: `Remove ${member.user.displayName}?` }),
            async () => {
                try { await removeOrgMember(member.id); loadMembers(); showToast(t('settings.userManagement.removed', 'Member removed'), 'success'); }
                catch (err) { showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error'); }
            }
        );
    };

    const handleToggleStatus = (member) => {
        const next = !member.user.active;
        showConfirm(
            next
                ? t('settings.userManagement.confirmActivate', { name: member.user.displayName, defaultValue: `Reactivate ${member.user.displayName}?` })
                : t('settings.userManagement.confirmDeactivate', { name: member.user.displayName, defaultValue: `Deactivate ${member.user.displayName}?` }),
            async () => {
                try {
                    await setMemberStatus(member.id, next);
                    loadMembers();
                    showToast(next ? t('settings.userManagement.activated', 'User reactivated') : t('settings.userManagement.deactivated', 'User deactivated'), 'success');
                } catch (err) { showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error'); }
            }
        );
    };

    const handleToggle2FA = async (member) => {
        try {
            await toggleMember2FA(member.id, !member.user.twoFactorEnabled);
            loadMembers();
        } catch (err) { showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error'); }
    };

    const handleRevokeInvite = async (inviteId) => {
        try { await revokeInvitation(inviteId); loadInvitations(); }
        catch (err) { showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error'); }
    };

    // ─── Create / edit / reset user ───
    const submitCreateUser = async () => {
        const m = createModal;
        if (!m.email || !m.displayName) {
            return showToast(t('settings.userManagement.requiredFields', 'Email and name are required'), 'error');
        }
        setCreateModal(p => ({ ...p, loading: true }));
        try {
            const res = await createMember({
                email: m.email, displayName: m.displayName, role: m.role,
                phone: m.phone, region: m.region, password: m.password
            });
            await loadMembers();
            showToast(res.data.message || t('settings.userManagement.created', 'User created'), 'success');
            setCreateModal(null);
        } catch (err) {
            showToast(err.response?.data?.error || t('settings.userManagement.createFailed', 'Failed to create user'), 'error');
            setCreateModal(p => ({ ...p, loading: false }));
        }
    };

    const submitEditUser = async () => {
        const m = editModal;
        setEditModal(p => ({ ...p, loading: true }));
        try {
            await updateMember(m.memberId, { displayName: m.displayName, email: m.email, phone: m.phone, region: m.region });
            await loadMembers();
            showToast(t('settings.userManagement.updated', 'User updated'), 'success');
            setEditModal(null);
        } catch (err) {
            showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error');
            setEditModal(p => ({ ...p, loading: false }));
        }
    };

    const submitResetPassword = async () => {
        const m = resetModal;
        if (m.newPassword.length < 8) {
            return showToast(t('settings.userManagement.pwTooShort', 'Password must be at least 8 characters'), 'error');
        }
        if (m.newPassword !== m.confirm) {
            return showToast(t('settings.password.mismatch', 'Passwords do not match'), 'error');
        }
        setResetModal(p => ({ ...p, loading: true }));
        try {
            const res = await resetMemberPassword(m.memberId, m.newPassword);
            showToast(res.data.message || t('settings.userManagement.pwReset', 'Password reset'), 'success');
            setResetModal(null);
        } catch (err) {
            showToast(err.response?.data?.error || t('common.failed', 'Failed'), 'error');
            setResetModal(p => ({ ...p, loading: false }));
        }
    };

    // ─── Helpers ───
    const getInitials = (name) => {
        if (!name) return '?';
        return name.split(' ').map(w => w[0]).join('').substring(0, 2).toUpperCase();
    };
    const formatStorage = (bytes) => {
        if (bytes < 0) return 'Unlimited';
        if (bytes < 1024) return `${bytes} B`;
        if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
        if (bytes < 1024 * 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
        return `${(bytes / (1024 * 1024 * 1024)).toFixed(1)} GB`;
    };
    const getUsageBarClass = (pct) => pct >= 90 ? 'usage-bar-fill danger' : pct >= 70 ? 'usage-bar-fill warning' : 'usage-bar-fill';
    const fmtDate = (d) => d ? new Date(d).toLocaleDateString(i18n.language) : '—';

    const filteredMembers = members.filter(m => {
        const q = filters.search.trim().toLowerCase();
        if (q && !(`${m.user.displayName} ${m.user.email}`.toLowerCase().includes(q))) return false;
        if (filters.role !== 'all' && m.role !== filters.role) return false;
        if (filters.status === 'active' && !m.user.active) return false;
        if (filters.status === 'inactive' && m.user.active) return false;
        return true;
    });

    // ─── Toggle component ───
    const Toggle = ({ checked, onChange }) => (
        <label style={{ position: 'relative', display: 'inline-block', width: '48px', height: '24px' }}>
            <input type="checkbox" checked={checked} onChange={onChange} style={{ opacity: 0, width: 0, height: 0 }} />
            <span style={{
                position: 'absolute', cursor: 'pointer', inset: 0,
                backgroundColor: checked ? 'var(--primary)' : 'var(--border)', transition: '0.3s', borderRadius: '24px'
            }}>
                <span style={{
                    position: 'absolute', height: '18px', width: '18px',
                    left: checked ? '26px' : '3px', bottom: '3px',
                    backgroundColor: 'white', transition: '0.3s', borderRadius: '50%'
                }} />
            </span>
        </label>
    );

    return (
        <div className="settings-page">
            <h1>{t('settings.title', 'Settings')}</h1>
            <p className="settings-subtitle">{t('settings.subtitle', 'Manage your account, organization, and subscription')}</p>

            {/* Tab Bar */}
            <div className="settings-tabs">
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button key={tab.id} className={`settings-tab ${activeTab === tab.id ? 'active' : ''}`} onClick={() => setActiveTab(tab.id)}>
                            <Icon size={16} />
                            {t(`settings.tabs.${tab.key}`, tab.key)}
                        </button>
                    );
                })}
            </div>

            {/* ═══════════ PROFILE ═══════════ */}
            {activeTab === 'profile' && (
                <>
                    <div className="settings-section">
                        <h2><User size={20} /> {t('settings.profile.title', 'Profile Information')}</h2>

                        {/* Avatar */}
                        <div className="avatar-row">
                            <div className="avatar-preview" onClick={() => avatarInputRef.current?.click()}>
                                {settings.profilePictureUrl
                                    ? <img src={settings.profilePictureUrl} alt="" />
                                    : <span>{getInitials(settings.displayName)}</span>}
                                <div className="avatar-cam"><Camera size={14} /></div>
                            </div>
                            <div>
                                <h3 style={{ margin: 0, color: 'var(--text-primary)' }}>{t('settings.profile.picture', 'Profile Picture')}</h3>
                                <p style={{ margin: '0.25rem 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    {t('settings.profile.pictureHint', 'Upload a new profile picture (max 2MB)')}
                                </p>
                            </div>
                            <input ref={avatarInputRef} type="file" accept="image/*" onChange={handleAvatarChange} style={{ display: 'none' }} />
                        </div>

                        <div className="settings-field">
                            <label className="settings-label">{t('settings.profile.displayName', 'Display Name')}</label>
                            <input className="settings-input" type="text" value={settings.displayName}
                                onChange={(e) => setSettings(p => ({ ...p, displayName: e.target.value }))} />
                        </div>
                        <div className="settings-field">
                            <label className="settings-label"><Mail size={14} style={{ marginRight: 4 }} />{t('settings.profile.email', 'Email')}</label>
                            <input className="settings-input" type="email" value={settings.email}
                                onChange={(e) => setSettings(p => ({ ...p, email: e.target.value }))} />
                        </div>
                        <div className="settings-field">
                            <label className="settings-label"><Phone size={14} style={{ marginRight: 4 }} />{t('settings.profile.phone', 'Phone Number')}</label>
                            <input className="settings-input" type="tel" value={settings.phone}
                                onChange={(e) => setSettings(p => ({ ...p, phone: e.target.value }))}
                                placeholder="+20 123 456 7890" />
                        </div>
                        {settings.region && (
                            <div className="settings-field">
                                <label className="settings-label">{t('settings.profile.region', 'Region')} ({t('settings.profile.readOnly', 'read-only')})</label>
                                <input className="settings-input" type="text" value={settings.region} disabled />
                            </div>
                        )}
                        <div className="settings-footer">
                            <button className="settings-btn-gold" onClick={handleSaveProfile} disabled={savingProfile}>
                                {savingProfile ? t('common.saving', 'Saving...') : t('settings.profile.saveChanges', 'Save Changes')}
                            </button>
                        </div>
                    </div>

                    <div className="settings-section">
                        <h2><Bell size={20} /> {t('settings.profile.notifications', 'Notifications')}</h2>
                        <div className="settings-toggle-row">
                            <div className="settings-toggle-info">
                                <h3>{t('settings.profile.pushNotifications', 'Push Notifications')}</h3>
                                <p>{t('settings.profile.pushDescription', 'Receive notifications about important updates')}</p>
                            </div>
                            <Toggle checked={settings.notifications} onChange={(e) => setSettings(p => ({ ...p, notifications: e.target.checked }))} />
                        </div>
                    </div>

                    <div className="settings-section">
                        <h2><Shield size={20} /> {t('settings.profile.security', 'Security')}</h2>
                        <div className="settings-toggle-row">
                            <div className="settings-toggle-info">
                                <h3>{t('settings.profile.twoFactor', 'Two-Factor Authentication')}</h3>
                                <p>{settings.twoFactorEnabled
                                    ? t('settings.twoFactor.activeDesc', 'Enabled — your account is protected')
                                    : t('settings.profile.twoFactorDescription', 'Add an extra layer of security to your account')}</p>
                            </div>
                            {settings.twoFactorEnabled
                                ? <button className="settings-btn-danger" onClick={() => setTwoFA({ open: true, step: 'disable', qrCode: '', secret: '', code: '', password: '', loading: false })}>
                                    {t('settings.twoFactor.disable', 'Disable')}
                                </button>
                                : <button className="settings-btn-gold" onClick={openEnable2FA}>
                                    <Shield size={16} /> {t('settings.twoFactor.enable', 'Enable')}
                                </button>}
                        </div>
                        <button className="settings-btn-outline" style={{ marginTop: '1rem' }}
                            onClick={() => setPwModal({ open: true, current: '', next: '', confirm: '', loading: false })}>
                            <Key size={16} /> {t('settings.profile.changePassword', 'Change Password')}
                        </button>
                    </div>
                </>
            )}

            {/* ═══════════ APPEARANCE ═══════════ */}
            {activeTab === 'appearance' && (
                <div className="settings-section">
                    <h2>{mode === 'dark' ? <Moon size={20} /> : <Sun size={20} />} {t('settings.appearance.title', 'Appearance')}</h2>
                    <div className="settings-toggle-row">
                        <div className="settings-toggle-info">
                            <h3>{t('settings.appearance.theme', 'Theme')}</h3>
                            <p>{t('settings.appearance.themeDescription', 'Choose your preferred color scheme')}</p>
                        </div>
                        <button className="settings-btn-outline" onClick={toggleMode}>
                            {mode === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                            {mode === 'dark' ? t('settings.appearance.light', 'Light') : t('settings.appearance.dark', 'Dark')}
                        </button>
                    </div>
                    <ThemePicker />
                    <div className="settings-field" style={{ marginTop: '1rem' }}>
                        <label className="settings-label"><Globe size={14} style={{ marginRight: 4 }} />{t('settings.appearance.language', 'Language')}</label>
                        <select className="settings-input" value={settings.language} onChange={(e) => handleLanguageChange(e.target.value)}>
                            <option value="en">English</option>
                            <option value="ar">العربية (Arabic)</option>
                            <option value="fr">Français (French)</option>
                            <option value="de">Deutsch (German)</option>
                            <option value="sw">Kiswahili (Swahili)</option>
                        </select>
                    </div>
                </div>
            )}

            {/* ═══════════ ORGANIZATION ═══════════ */}
            {activeTab === 'organization' && (
                <div className="settings-section">
                    <h2><Building2 size={20} /> {t('settings.organization.title', 'Organization Details')}</h2>
                    {org ? (
                        <>
                            <div className="settings-field">
                                <label className="settings-label">{t('settings.organization.name', 'Organization Name')}</label>
                                <input className="settings-input" type="text" value={orgForm.name}
                                    onChange={(e) => setOrgForm({ name: e.target.value })} disabled={!isAdmin} />
                            </div>
                            <div className="settings-field">
                                <label className="settings-label">{t('settings.organization.slug', 'Slug (URL identifier)')}</label>
                                <input className="settings-input" type="text" value={org.slug || ''} disabled />
                            </div>
                            <div className="settings-field">
                                <label className="settings-label">{t('settings.organization.yourRole', 'Your Role')}</label>
                                <span className={`role-badge ${(userRole || '').toLowerCase()}`}>{ROLE_LABELS[userRole] || userRole}</span>
                            </div>
                            <div className="settings-field">
                                <label className="settings-label">{t('settings.organization.members', 'Members')}</label>
                                <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{org.memberCount}</span>
                            </div>
                            {isAdmin && (
                                <div className="settings-footer" style={{ marginTop: '1rem' }}>
                                    <button className="settings-btn-gold" onClick={handleSaveOrg} disabled={orgLoading}>
                                        {orgLoading ? t('settings.organization.saving', 'Saving...') : t('settings.organization.saveOrganization', 'Save Organization')}
                                    </button>
                                </div>
                            )}
                        </>
                    ) : <p style={{ color: 'var(--text-muted)' }}>{t('settings.organization.loading', 'Loading organization...')}</p>}
                </div>
            )}

            {/* ═══════════ TEAM (User Management) ═══════════ */}
            {activeTab === 'team' && (
                <>
                    {/* Invite */}
                    {isAdmin && (
                        <div className="settings-section">
                            <h2><UserPlus size={20} /> {t('settings.teamTab.inviteTitle', 'Invite Member')}</h2>
                            <div className="invite-row">
                                <div className="settings-field">
                                    <label className="settings-label">{t('settings.teamTab.emailLabel', 'Email Address')}</label>
                                    <input className="settings-input" type="email" value={inviteForm.email}
                                        onChange={(e) => setInviteForm(p => ({ ...p, email: e.target.value }))} placeholder="colleague@example.com" />
                                </div>
                                <select value={inviteForm.role} onChange={(e) => setInviteForm(p => ({ ...p, role: e.target.value }))}>
                                    <option value="ADMIN">{t('settings.roles.admin', 'Admin')}</option>
                                    <option value="MEMBER">{t('settings.roles.member', 'Member')}</option>
                                    <option value="VIEWER">{t('settings.roles.viewer', 'Viewer')}</option>
                                </select>
                                <button className="settings-btn-gold" onClick={handleInvite} disabled={teamLoading || !inviteForm.email}>
                                    {teamLoading ? t('settings.teamTab.sending', 'Sending...') : t('settings.teamTab.sendInvite', 'Send Invite')}
                                </button>
                            </div>
                            {inviteLink && (
                                <div className="invite-link-banner">
                                    <Check size={16} color="var(--success-color)" />
                                    <code>{inviteLink}</code>
                                    <button className="settings-btn-outline" onClick={handleCopyLink} style={{ padding: '0.375rem 0.75rem' }}>
                                        {linkCopied ? <Check size={14} /> : <Copy size={14} />}
                                        {linkCopied ? t('settings.teamTab.copied', 'Copied!') : t('settings.teamTab.copy', 'Copy')}
                                    </button>
                                </div>
                            )}
                        </div>
                    )}

                    {/* Members table */}
                    <div className="settings-section">
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.75rem', marginBottom: '1rem' }}>
                            <h2 style={{ margin: 0 }}><Users size={20} /> {t('settings.userManagement.title', 'Team Members')} ({members.length})</h2>
                            {isAdmin && (
                                <button className="settings-btn-gold" onClick={() => setCreateModal({ email: '', displayName: '', role: 'MEMBER', phone: '', region: '', password: '', loading: false })}>
                                    <Plus size={16} /> {t('settings.userManagement.addUser', 'Add User')}
                                </button>
                            )}
                        </div>

                        {/* Filters */}
                        <div className="um-filters">
                            <div className="um-search">
                                <Search size={14} />
                                <input type="text" value={filters.search} placeholder={t('settings.userManagement.searchPlaceholder', 'Search by name or email...')}
                                    onChange={(e) => setFilters(p => ({ ...p, search: e.target.value }))} />
                            </div>
                            <select value={filters.role} onChange={(e) => setFilters(p => ({ ...p, role: e.target.value }))}>
                                <option value="all">{t('settings.userManagement.allRoles', 'All Roles')}</option>
                                <option value="OWNER">{t('settings.roles.owner', 'Owner')}</option>
                                <option value="ADMIN">{t('settings.roles.admin', 'Admin')}</option>
                                <option value="MEMBER">{t('settings.roles.member', 'Member')}</option>
                                <option value="VIEWER">{t('settings.roles.viewer', 'Viewer')}</option>
                            </select>
                            <select value={filters.status} onChange={(e) => setFilters(p => ({ ...p, status: e.target.value }))}>
                                <option value="all">{t('settings.userManagement.allStatus', 'All Status')}</option>
                                <option value="active">{t('settings.userManagement.active', 'Active')}</option>
                                <option value="inactive">{t('settings.userManagement.inactive', 'Inactive')}</option>
                            </select>
                        </div>

                        <div className="um-table-wrap">
                            <table className="um-table">
                                <thead>
                                    <tr>
                                        <th>{t('settings.userManagement.colUser', 'User')}</th>
                                        <th>{t('settings.userManagement.colRole', 'Role')}</th>
                                        <th>{t('settings.userManagement.colRegion', 'Region')}</th>
                                        <th>{t('settings.userManagement.colContact', 'Contact')}</th>
                                        <th>{t('settings.userManagement.col2fa', '2FA')}</th>
                                        <th>{t('settings.userManagement.colStatus', 'Status')}</th>
                                        {isAdmin && <th>{t('settings.userManagement.colActions', 'Actions')}</th>}
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredMembers.map(m => {
                                        const isSelf = m.userId === currentUserId;
                                        return (
                                            <tr key={m.id}>
                                                <td>
                                                    <div className="um-user">
                                                        <div className="member-avatar um-avatar">
                                                            {m.user.profilePictureUrl ? <img src={m.user.profilePictureUrl} alt="" /> : getInitials(m.user.displayName)}
                                                        </div>
                                                        <div className="member-details">
                                                            <div className="name">{m.user.displayName}</div>
                                                            <div className="email">{m.user.email}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td>
                                                    {isOwner && m.role !== 'OWNER' && !isSelf ? (
                                                        <select className="um-role-select" value={m.role} onChange={(e) => handleChangeRole(m.id, e.target.value)}>
                                                            <option value="ADMIN">{t('settings.roles.admin', 'Admin')}</option>
                                                            <option value="MEMBER">{t('settings.roles.member', 'Member')}</option>
                                                            <option value="VIEWER">{t('settings.roles.viewer', 'Viewer')}</option>
                                                        </select>
                                                    ) : (
                                                        <span className={`role-badge ${m.role.toLowerCase()}`}>
                                                            {m.role === 'OWNER' && <Crown size={10} style={{ marginRight: 3 }} />}
                                                            {ROLE_LABELS[m.role]}
                                                        </span>
                                                    )}
                                                </td>
                                                <td>{m.user.region || <span style={{ color: 'var(--text-muted)' }}>—</span>}</td>
                                                <td>
                                                    <div className="email">{m.user.phone || <span style={{ color: 'var(--text-muted)' }}>{t('settings.userManagement.noPhone', 'No phone')}</span>}</div>
                                                    <div className="email" style={{ fontSize: '0.72rem' }}>{t('settings.userManagement.lastLogin', 'Last login')}: {fmtDate(m.user.lastLoginAt)}</div>
                                                </td>
                                                <td>
                                                    {isAdmin ? (
                                                        <button className={`um-pill ${m.user.twoFactorEnabled ? 'on' : 'off'}`} onClick={() => handleToggle2FA(m)} title={t('settings.userManagement.toggle2fa', 'Toggle 2FA')}>
                                                            {m.user.twoFactorEnabled ? t('settings.userManagement.enabled', 'Enabled') : t('settings.userManagement.disabled', 'Disabled')}
                                                        </button>
                                                    ) : (
                                                        <span className={`um-pill ${m.user.twoFactorEnabled ? 'on' : 'off'}`}>
                                                            {m.user.twoFactorEnabled ? t('settings.userManagement.enabled', 'Enabled') : t('settings.userManagement.disabled', 'Disabled')}
                                                        </span>
                                                    )}
                                                </td>
                                                <td>
                                                    <span className={`um-status ${m.user.active ? 'active' : 'inactive'}`}>
                                                        <span className="dot" /> {m.user.active ? t('settings.userManagement.active', 'Active') : t('settings.userManagement.inactive', 'Inactive')}
                                                    </span>
                                                </td>
                                                {isAdmin && (
                                                    <td>
                                                        <div className="um-actions">
                                                            <button className="um-icon" title={t('settings.userManagement.edit', 'Edit')}
                                                                onClick={() => setEditModal({ memberId: m.id, displayName: m.user.displayName, email: m.user.email, phone: m.user.phone || '', region: m.user.region || '', loading: false })}>
                                                                <Pencil size={14} />
                                                            </button>
                                                            {!isSelf && (
                                                                <button className="um-icon" title={t('settings.userManagement.resetPassword', 'Reset Password')}
                                                                    onClick={() => setResetModal({ memberId: m.id, name: m.user.displayName, newPassword: '', confirm: '', loading: false })}>
                                                                    <KeyRound size={14} />
                                                                </button>
                                                            )}
                                                            {!isSelf && m.role !== 'OWNER' && (
                                                                <button className={`um-icon ${m.user.active ? 'danger' : ''}`} title={m.user.active ? t('settings.userManagement.deactivate', 'Deactivate') : t('settings.userManagement.activate', 'Activate')}
                                                                    onClick={() => handleToggleStatus(m)}>
                                                                    <Power size={14} />
                                                                </button>
                                                            )}
                                                            {!isSelf && m.role !== 'OWNER' && (
                                                                <button className="um-icon danger" title={t('settings.userManagement.remove', 'Remove')} onClick={() => handleRemoveMember(m)}>
                                                                    <Trash2 size={14} />
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                    {filteredMembers.length === 0 && (
                                        <tr><td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '1.5rem' }}>
                                            {t('settings.userManagement.noResults', 'No users match your filters')}
                                        </td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>

                    {/* Pending Invitations */}
                    {isAdmin && invitations.length > 0 && (
                        <div className="settings-section">
                            <h2><Mail size={20} /> {t('settings.teamTab.pendingTitle', 'Pending Invitations')} ({invitations.length})</h2>
                            {invitations.map(inv => (
                                <div key={inv.id} className="member-card">
                                    <div className="member-info">
                                        <div className="member-avatar" style={{ opacity: 0.5 }}>{getInitials(inv.email)}</div>
                                        <div className="member-details">
                                            <div className="name">{inv.email}</div>
                                            <div className="email">{inv.expired ? `⚠️ ${t('settings.teamTab.expired', 'Expired')}` : `${t('settings.teamTab.expires', 'Expires')} ${fmtDate(inv.expiresAt)}`}</div>
                                        </div>
                                    </div>
                                    <div className="member-actions">
                                        <span className={`role-badge ${inv.role.toLowerCase()}`}>{ROLE_LABELS[inv.role]}</span>
                                        <button className="settings-btn-danger" onClick={() => handleRevokeInvite(inv.id)} title={t('settings.teamTab.revokeInvite', 'Revoke')}>
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* ═══════════ SUBSCRIPTION ═══════════ */}
            {activeTab === 'subscription' && (
                <>
                    {usage ? (
                        <>
                            <div className="plan-card">
                                <div className="plan-header">
                                    <div>
                                        <div className="plan-name">{usage.planName} {t('settings.subscription.plan', 'Plan')}</div>
                                        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                                            {subscription?.status === 'ACTIVE' ? `✓ ${t('settings.subscription.planActive', 'Active')}` : subscription?.status || t('settings.subscription.planActive', 'Active')}
                                        </div>
                                    </div>
                                    <div className="plan-price">
                                        {usage.price === null ? t('settings.subscription.custom', 'Custom') : usage.price === 0 ? t('settings.subscription.free', 'Free') : (<>${usage.price}<span>{t('settings.subscription.perMonth', '/mo')}</span></>)}
                                    </div>
                                </div>
                                <ul className="features-list">{(usage.features || []).map((f, i) => <li key={i}>{f}</li>)}</ul>
                            </div>

                            <div className="settings-section">
                                <h2><Zap size={20} /> {t('settings.subscription.title', 'Resource Usage')}</h2>
                                {Object.entries(usage.stats || {}).map(([key, stat]) => {
                                    const displayValue = key === 'storage'
                                        ? `${formatStorage(stat.current)} / ${stat.unlimited ? '∞' : formatStorage(stat.limit)}`
                                        : `${stat.current} / ${stat.unlimited ? '∞' : stat.limit}`;
                                    return (
                                        <div key={key} className="usage-item">
                                            <div className="usage-label">
                                                <span className="label">{t(`settings.usage.${key}`, key)}</span>
                                                <span className="value">{displayValue}</span>
                                            </div>
                                            <div className="usage-bar">
                                                <div className={getUsageBarClass(stat.percentage)} style={{ width: stat.unlimited ? '0%' : `${Math.min(stat.percentage, 100)}%` }} />
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {usage.plan !== 'ENTERPRISE' && (
                                <div className="settings-section" style={{ textAlign: 'center' }}>
                                    <h2 style={{ justifyContent: 'center' }}><Zap size={20} /> {t('settings.subscription.upgradeTitle', 'Upgrade Your Plan')}</h2>
                                    <p style={{ color: 'var(--text-muted)', marginBottom: '1rem', fontSize: '0.9rem' }}>{t('settings.subscription.upgradeDescription', 'Need more resources? Upgrade to unlock higher limits.')}</p>
                                    <button className="settings-btn-gold" onClick={() => showToast(t('settings.subscription.upgradeSoon', 'Stripe integration coming soon!'), 'info')}>
                                        <Zap size={16} /> {t('settings.subscription.upgradeButton', 'Upgrade Plan')}
                                    </button>
                                </div>
                            )}
                        </>
                    ) : <p style={{ color: 'var(--text-muted)', textAlign: 'center', padding: '2rem' }}>{t('settings.subscription.loading', 'Loading subscription info...')}</p>}
                </>
            )}

            {/* ═══════════ MODALS ═══════════ */}
            {pwModal.open && (
                <Modal title={t('settings.profile.changePassword', 'Change Password')} onClose={() => setPwModal(p => ({ ...p, open: false }))}>
                    <Field label={t('settings.password.current', 'Current Password')} type="password" value={pwModal.current} onChange={(v) => setPwModal(p => ({ ...p, current: v }))} />
                    <Field label={t('settings.password.new', 'New Password')} type="password" value={pwModal.next} onChange={(v) => setPwModal(p => ({ ...p, next: v }))} hint={t('settings.password.min', 'Minimum 6 characters')} />
                    <Field label={t('settings.password.confirm', 'Confirm New Password')} type="password" value={pwModal.confirm} onChange={(v) => setPwModal(p => ({ ...p, confirm: v }))} />
                    <ModalFooter onCancel={() => setPwModal(p => ({ ...p, open: false }))} onSubmit={submitChangePassword} loading={pwModal.loading} submitLabel={t('settings.profile.changePassword', 'Change Password')} cancelLabel={t('common.cancel', 'Cancel')} />
                </Modal>
            )}

            {twoFA.open && twoFA.step === 'qr' && (
                <Modal title={t('settings.twoFactor.setupTitle', 'Set Up Two-Factor Authentication')} onClose={() => setTwoFA(p => ({ ...p, open: false }))}>
                    {twoFA.loading && !twoFA.qrCode ? (
                        <p style={{ color: 'var(--text-muted)' }}>{t('common.loading', 'Loading...')}</p>
                    ) : (
                        <>
                            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t('settings.twoFactor.scanQr', 'Scan this QR code with Google Authenticator, Authy, or another TOTP app, then enter the 6-digit code.')}</p>
                            {twoFA.qrCode && <div style={{ textAlign: 'center', margin: '1rem 0' }}><img src={twoFA.qrCode} alt="2FA QR" style={{ width: 180, height: 180 }} /></div>}
                            {twoFA.secret && <p style={{ fontSize: '0.72rem', textAlign: 'center', color: 'var(--text-muted)', wordBreak: 'break-all' }}>{t('settings.twoFactor.manualKey', 'Manual key')}: {twoFA.secret}</p>}
                            <Field label={t('settings.twoFactor.enterCode', 'Verification Code')} value={twoFA.code} onChange={(v) => setTwoFA(p => ({ ...p, code: v }))} placeholder="123456" />
                            <ModalFooter onCancel={() => setTwoFA(p => ({ ...p, open: false }))} onSubmit={submitVerify2FA} loading={twoFA.loading} submitLabel={t('settings.twoFactor.verify', 'Verify & Enable')} cancelLabel={t('common.cancel', 'Cancel')} />
                        </>
                    )}
                </Modal>
            )}

            {twoFA.open && twoFA.step === 'disable' && (
                <Modal title={t('settings.twoFactor.disableTitle', 'Disable Two-Factor Authentication')} onClose={() => setTwoFA(p => ({ ...p, open: false }))}>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }}>{t('settings.twoFactor.disableHint', 'Enter your password to confirm.')}</p>
                    <Field label={t('settings.password.current', 'Password')} type="password" value={twoFA.password} onChange={(v) => setTwoFA(p => ({ ...p, password: v }))} />
                    <ModalFooter onCancel={() => setTwoFA(p => ({ ...p, open: false }))} onSubmit={submitDisable2FA} loading={twoFA.loading} submitLabel={t('settings.twoFactor.disable', 'Disable')} cancelLabel={t('common.cancel', 'Cancel')} danger />
                </Modal>
            )}

            {createModal && (
                <Modal title={t('settings.userManagement.createTitle', 'Create New User')} onClose={() => setCreateModal(null)}>
                    <div className="modal-grid">
                        <Field label={t('settings.profile.email', 'Email')} type="email" value={createModal.email} onChange={(v) => setCreateModal(p => ({ ...p, email: v }))} placeholder="user@example.com" required />
                        <Field label={t('settings.profile.displayName', 'Display Name')} value={createModal.displayName} onChange={(v) => setCreateModal(p => ({ ...p, displayName: v }))} required />
                        <SelectField label={t('settings.userManagement.colRole', 'Role')} value={createModal.role} onChange={(v) => setCreateModal(p => ({ ...p, role: v }))}
                            options={[['ADMIN', t('settings.roles.admin', 'Admin')], ['MEMBER', t('settings.roles.member', 'Member')], ['VIEWER', t('settings.roles.viewer', 'Viewer')]]} />
                        <Field label={t('settings.profile.region', 'Region')} value={createModal.region} onChange={(v) => setCreateModal(p => ({ ...p, region: v }))} />
                        <Field label={t('settings.profile.phone', 'Phone')} type="tel" value={createModal.phone} onChange={(v) => setCreateModal(p => ({ ...p, phone: v }))} />
                        <Field label={t('settings.userManagement.initialPassword', 'Initial Password')} type="text" value={createModal.password} onChange={(v) => setCreateModal(p => ({ ...p, password: v }))} hint={t('settings.userManagement.passwordHint', 'Leave empty to auto-generate (min 8 chars)')} />
                    </div>
                    <ModalFooter onCancel={() => setCreateModal(null)} onSubmit={submitCreateUser} loading={createModal.loading} submitLabel={t('settings.userManagement.createUser', 'Create User')} cancelLabel={t('common.cancel', 'Cancel')} />
                </Modal>
            )}

            {editModal && (
                <Modal title={t('settings.userManagement.editTitle', 'Edit User')} onClose={() => setEditModal(null)}>
                    <div className="modal-grid">
                        <Field label={t('settings.profile.displayName', 'Display Name')} value={editModal.displayName} onChange={(v) => setEditModal(p => ({ ...p, displayName: v }))} />
                        <Field label={t('settings.profile.email', 'Email')} type="email" value={editModal.email} onChange={(v) => setEditModal(p => ({ ...p, email: v }))} />
                        <Field label={t('settings.profile.phone', 'Phone')} type="tel" value={editModal.phone} onChange={(v) => setEditModal(p => ({ ...p, phone: v }))} />
                        <Field label={t('settings.profile.region', 'Region')} value={editModal.region} onChange={(v) => setEditModal(p => ({ ...p, region: v }))} />
                    </div>
                    <ModalFooter onCancel={() => setEditModal(null)} onSubmit={submitEditUser} loading={editModal.loading} submitLabel={t('common.save', 'Save')} cancelLabel={t('common.cancel', 'Cancel')} />
                </Modal>
            )}

            {resetModal && (
                <Modal title={t('settings.userManagement.resetTitle', { name: resetModal.name, defaultValue: `Reset password for ${resetModal.name}` })} onClose={() => setResetModal(null)}>
                    <Field label={t('settings.password.new', 'New Password')} type="password" value={resetModal.newPassword} onChange={(v) => setResetModal(p => ({ ...p, newPassword: v }))} hint={t('settings.userManagement.pwMin', 'At least 8 characters')} />
                    <Field label={t('settings.password.confirm', 'Confirm Password')} type="password" value={resetModal.confirm} onChange={(v) => setResetModal(p => ({ ...p, confirm: v }))} />
                    <ModalFooter onCancel={() => setResetModal(null)} onSubmit={submitResetPassword} loading={resetModal.loading} submitLabel={t('settings.userManagement.resetPassword', 'Reset Password')} cancelLabel={t('common.cancel', 'Cancel')} />
                </Modal>
            )}
        </div>
    );
}

// ─── Reusable modal primitives (SDK MMModal shell; call sites unchanged) ───
function Modal({ title, onClose, children }) {
    return (
        <MMModal isOpen onClose={onClose} title={title}>
            {children}
        </MMModal>
    );
}

function Field({ label, value, onChange, type = 'text', placeholder, hint, required }) {
    return (
        <div className="settings-field">
            <label className="settings-label">{label}{required && <span style={{ color: 'var(--danger-color)' }}> *</span>}</label>
            <input className="settings-input" type={type} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
            {hint && <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', margin: '0.25rem 0 0' }}>{hint}</p>}
        </div>
    );
}

function SelectField({ label, value, onChange, options }) {
    return (
        <div className="settings-field">
            <label className="settings-label">{label}</label>
            <select className="settings-input" value={value} onChange={(e) => onChange(e.target.value)}>
                {options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
            </select>
        </div>
    );
}

function ModalFooter({ onCancel, onSubmit, loading, submitLabel, cancelLabel, danger }) {
    return (
        <div className="settings-footer" style={{ marginTop: '1.25rem' }}>
            <MMButton variant="ghost" onClick={onCancel}>{cancelLabel}</MMButton>
            <MMButton variant={danger ? 'danger' : 'gold'} onClick={onSubmit} isLoading={loading}>
                {submitLabel}
            </MMButton>
        </div>
    );
}

export default SettingsPage;
