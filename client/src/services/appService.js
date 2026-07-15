import api from './api';

/**
 * App Service — generic API client for the template.
 *
 * Add your application's API calls here and import this service in your pages:
 *   import appService from '../services/appService';
 *
 * All calls go through the shared axios instance (services/api.js), which
 * attaches the JWT automatically and redirects to /login on 401.
 * Backend endpoints live in server/src/routes/app.js (mounted at /api/app).
 */

// Generic collection example — mirrors GET /api/app/items
const getItems = async (params = {}) => {
    const response = await api.get('/app/items', { params });
    return response.data;
};

const createItem = async (data) => {
    const response = await api.post('/app/items', data);
    return response.data;
};

// Documents — mirrors GET /api/app/documents (backs DocumentsLibrary page)
const getDocuments = async (filters = {}) => {
    const response = await api.get('/app/documents', { params: filters });
    return response.data;
};

// Generic report runner — mirrors GET /api/app/reports/:reportId
// Used by ReportsExplorer once you define reports for your domain.
const runReport = async (reportId, params = {}) => {
    const response = await api.get(`/app/reports/${reportId}`, { params });
    return response.data;
};

export default {
    getItems,
    createItem,
    getDocuments,
    runReport,
};
