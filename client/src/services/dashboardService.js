import api from './api';

/**
 * Dashboard service — AI dashboard builder API.
 *
 * Dashboards hold Cards. A card is generated from a natural-language question
 * (generateQuery → MicroMind SQL), then renderDashboard executes the stored SQL
 * (read-only) and returns rows for SmartChart. All calls are tenant-scoped server-side.
 */
const dashboardService = {
    getMyDashboards: async (search) => {
        const params = search ? { search } : {};
        const response = await api.get('/dashboards/my-dashboards', { params });
        return response.data;
    },

    createDashboard: async (data) => {
        const response = await api.post('/dashboards', data);
        return response.data;
    },

    getDashboard: async (id) => {
        const response = await api.get(`/dashboards/${id}`);
        return response.data;
    },

    getBuiltInDashboard: async (role) => {
        const response = await api.get(`/dashboards/built-in/${role}`);
        return response.data;
    },

    updateDashboard: async (id, data) => {
        const response = await api.put(`/dashboards/${id}`, data);
        return response.data;
    },

    deleteDashboard: async (id) => {
        const response = await api.delete(`/dashboards/${id}`);
        return response.data;
    },

    // Cards (AI generation + management)
    generateQuery: async (id, question) => {
        const response = await api.post(`/dashboards/${id}/cards`, { question });
        return response.data;
    },

    deleteCard: async (id, cardId) => {
        const response = await api.delete(`/dashboards/${id}/cards/${cardId}`);
        return response.data;
    },

    updateCard: async (id, cardId, { title }) => {
        const response = await api.patch(`/dashboards/${id}/cards/${cardId}`, { title });
        return response.data;
    },

    renderDashboard: async (id) => {
        const response = await api.post(`/dashboards/${id}/render`);
        return response.data;
    },

    updateLayout: async (id, cards) => {
        const response = await api.patch(`/dashboards/${id}/layout`, { cards });
        return response.data;
    },
};

export default dashboardService;
