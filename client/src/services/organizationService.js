/**
 * Organization Service
 * 
 * Client-side service layer for all SAAS management API calls:
 * organization details, team members, invitations, and subscription.
 */

import api from './api';

// ============================================================================
// ORGANIZATION
// ============================================================================

/** Get current org details + member count + subscription summary */
export const getOrganization = () => api.get('/organization');

/** Update org name, logo, or settings (ADMIN+) */
export const updateOrganization = (data) => api.put('/organization', data);

// ============================================================================
// TEAM MEMBERS
// ============================================================================

/** List all members with roles and profiles */
export const getOrganizationMembers = () => api.get('/organization/members');

/** Change a member's role (OWNER only) */
export const updateMemberRole = (memberId, role) =>
    api.put(`/organization/members/${memberId}/role`, { role });

/** Remove a member from the org (ADMIN+, cannot remove OWNER) */
export const removeMember = (memberId) =>
    api.delete(`/organization/members/${memberId}`);

// ── Admin user lifecycle (ADMIN+) ──────────────────────────────────────────

/** Provision a new user account + add to the org. Returns initialPassword if auto-generated. */
export const createMember = (data) =>
    api.post('/organization/members', data);

/** Edit a member's user details (displayName, email, phone, region) */
export const updateMember = (memberId, data) =>
    api.put(`/organization/members/${memberId}`, data);

/** Reset a member's password (admin-driven) */
export const resetMemberPassword = (memberId, newPassword) =>
    api.post(`/organization/members/${memberId}/reset-password`, { newPassword });

/** Activate / deactivate a member's account */
export const setMemberStatus = (memberId, active) =>
    api.put(`/organization/members/${memberId}/status`, { active });

/** Force-enable / force-disable a member's 2FA */
export const toggleMember2FA = (memberId, enabled) =>
    api.put(`/organization/members/${memberId}/toggle-2fa`, { enabled });

// ============================================================================
// INVITATIONS
// ============================================================================

/** Create invitation + get invite link (ADMIN+) */
export const inviteMember = (email, role = 'MEMBER') =>
    api.post('/organization/invite', { email, role });

/** List pending invitations (ADMIN+) */
export const getInvitations = () => api.get('/organization/invitations');

/** Revoke a pending invitation (ADMIN+) */
export const revokeInvitation = (invitationId) =>
    api.delete(`/organization/invitations/${invitationId}`);

// ============================================================================
// SUBSCRIPTION
// ============================================================================

/** Get subscription plan + usage stats + limits */
export const getSubscription = () => api.get('/organization/subscription');

// ============================================================================
// PUBLIC AUTH (for SignupPage & InviteAcceptPage)
// ============================================================================

/** Self-service registration: creates user + org + membership + subscription */
export const register = (data) => api.post('/auth/register', data);

/** Validate an invitation token (returns org name + role) */
export const validateInvite = (token) => api.get(`/auth/invite/${token}`);

/** Accept an invitation: creates user + joins org */
export const acceptInvite = (data) => api.post('/auth/accept-invite', data);

// ============================================================================
// PASSWORD RESET
// ============================================================================

/** Request a password reset email (always succeeds to prevent email enumeration) */
export const forgotPassword = (email) => api.post('/auth/forgot-password', { email });

/** Validate a reset token before showing the form */
export const validateResetToken = async (token) => {
    const response = await api.get(`/auth/reset-password/${token}`);
    return response.data;
};

/** Reset password using a valid token */
export const resetPassword = (token, password) =>
    api.post('/auth/reset-password', { token, password });

export default {
    getOrganization,
    updateOrganization,
    getOrganizationMembers,
    updateMemberRole,
    removeMember,
    createMember,
    updateMember,
    resetMemberPassword,
    setMemberStatus,
    toggleMember2FA,
    inviteMember,
    getInvitations,
    revokeInvitation,
    getSubscription,
    register,
    validateInvite,
    acceptInvite,
    forgotPassword,
    validateResetToken,
    resetPassword
};
