import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: API_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

export const authAPI = {
    login: async (credentials: any) => {
        const response = await api.post('/api/auth/login', credentials);
        return response.data;
    },
    register: async (data: any) => {
        const response = await api.post('/api/auth/register', data);
        return response.data;
    },
    verify: async (token: string) => {
        const response = await api.post('/api/auth/verify', { token }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
};

export const userAPI = {
    getProfile: async (userId: string, token: string) => {
        const response = await api.get(`/api/users/${userId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    completeProfile: async (userId: string, data: any, token: string) => {
        const response = await api.post(`/api/users/${userId}/complete-profile`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    updateUser: async (userId: string, data: any, token: string) => {
        const response = await api.put(`/api/users/${userId}`, data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    addSkill: async (userId: string, skillData: any, token: string) => {
        const response = await api.post(`/api/users/${userId}/skills`, skillData, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    deleteSkill: async (userId: string, skillId: string, token: string) => {
        const response = await api.delete(`/api/users/${userId}/skills/${skillId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    uploadResume: async (userId: string, formData: FormData, token: string) => {
        const response = await api.post(`/api/users/${userId}/upload-resume`, formData, {
            headers: {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },
    deleteResume: async (userId: string, token: string) => {
        const response = await api.delete(`/api/files/${userId}/resume`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    downloadResume: async (userId: string, token: string) => {
        const response = await api.get(`/api/files/${userId}/resume`, {
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'blob'
        });
        return response.data;
    },
    checkATS: async (userId: string, targetRole: string, token: string) => {
        const response = await api.post(`/api/users/${userId}/check-ats`, { target_role: targetRole }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    downloadOptimizedResume: async (userId: string, token: string) => {
        const response = await api.get(`/api/files/${userId}/resume/optimized`, {
            headers: { Authorization: `Bearer ${token}` },
            responseType: 'blob'
        });
        return response.data;
    }
};

export const skillsAPI = {
    getAllSkills: async () => {
        const response = await api.get('/api/skills');
        return response.data;
    },
    getCareerRoles: async () => {
        const response = await api.get('/api/skills/career-roles');
        return response.data;
    },
    analyzeGap: async (currentSkills: string[], targetRole: string) => {
        const response = await api.post('/api/skills/analyze-gap', { current_skills: currentSkills, target_role: targetRole });
        return response.data;
    }
};

export const roadmapAPI = {
    getUserRoadmaps: async (userId: string, token: string, search?: string, status?: string, sort?: string) => {
        const params: any = {};
        if (search) params.search = search;
        if (status) params.status = status;
        if (sort) params.sort = sort;

        const response = await api.get(`/api/roadmaps/user/${userId}`, {
            params,
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    getRoadmap: async (roadmapId: string, token: string) => {
        const response = await api.get(`/api/roadmaps/${roadmapId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    createRoadmap: async (data: any, token: string) => {
        const response = await api.post('/api/roadmaps/generate', data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    updateResourceStatus: async (roadmapId: string, moduleId: string, resourceId: string, status: string, timeSpent: number, token: string) => {
        const response = await api.put(`/api/roadmaps/${roadmapId}/modules/${moduleId}/resources/${resourceId}`, {
            status,
            time_spent_seconds: timeSpent
        }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    deleteRoadmap: async (roadmapId: string, token: string) => {
        const response = await api.delete(`/api/roadmaps/${roadmapId}`, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    openResource: async (roadmapId: string, moduleId: string, resourceId: string, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/open-resource`, null, {
            params: { module_id: moduleId, resource_id: resourceId },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    updateTimeSpent: async (roadmapId: string, moduleId: string, resourceId: string, timeSpent: number, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/update-time`, null, {
            params: { module_id: moduleId, resource_id: resourceId, time_spent_seconds: timeSpent },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    completeResource: async (roadmapId: string, moduleId: string, resourceId: string, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/complete-resource`, null, {
            params: { module_id: moduleId, resource_id: resourceId },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    skipResource: async (roadmapId: string, moduleId: string, resourceId: string, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/skip-resource`, null, {
            params: { module_id: moduleId, resource_id: resourceId },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    skipModule: async (roadmapId: string, moduleId: string, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/skip-module`, null, {
            params: { module_id: moduleId },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    rateResource: async (roadmapId: string, userId: string, resourceUrl: string, rating: number, comment: string | undefined, token: string) => {
        const response = await api.post(`/api/roadmaps/${roadmapId}/rate-resource`, { rating, comment }, {
            params: { user_id: userId, resource_url: resourceUrl },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    getTemplates: async (token: string, category?: string) => {
        const params: any = {};
        if (category && category !== 'all') params.category = category;
        const response = await api.get('/api/roadmaps/templates', {
            params,
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    cloneTemplate: async (templateId: string, userId: string, token: string) => {
        const response = await api.post(`/api/roadmaps/templates/${templateId}/clone`, null, {
            params: { user_id: userId },
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
};

export const apiRequest = async (url: string, options: any = {}) => {
    const { method = 'GET', body, headers = {} } = options;
    const response = await api({
        url,
        method,
        data: body ? (typeof body === 'string' ? JSON.parse(body) : body) : undefined,
        headers
    });
    return response.data;
};

export const projectAPI = {
    generateProjects: async (data: any, token: string) => {
        const response = await api.post('/api/projects/generate', data, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    },
    getSavedProjects: async (token?: string) => {
        const response = await api.get('/api/projects/saved', {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        return response.data;
    },
    saveProject: async (project: any, token?: string) => {
        const response = await api.post('/api/projects/saved', project, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        return response.data;
    },
    deleteProject: async (projectId: string, token?: string) => {
        const response = await api.delete(`/api/projects/saved/${projectId}`, {
            headers: token ? { Authorization: `Bearer ${token}` } : {}
        });
        return response.data;
    },
    generateProjectPlan: async (project: any, token: string) => {
        const response = await api.post('/api/projects/generate-plan', project, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
};

export const trendingAPI = {
    getSkills: async (category?: string) => {
        const url = category
            ? `/api/trending/skills?category=${encodeURIComponent(category)}`
            : '/api/trending/skills';
        const response = await api.get(url);
        return response.data;
    },
    getCategories: async () => {
        const response = await api.get('/api/trending/categories');
        return response.data;
    },
    getAnalytics: async () => {
        const response = await api.get('/api/trending/analytics');
        return response.data;
    }
};

export const chatbotAPI = {
    sendMessage: async (message: string, history: any[], token: string) => {
        const response = await api.post('/api/chatbot', { message, history }, {
            headers: { Authorization: `Bearer ${token}` }
        });
        return response.data;
    }
};
