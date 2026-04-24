const API_BASE = import.meta.env.VITE_API_URL || '/api';

class ApiService {
  constructor() {
    this.baseUrl = API_BASE;
  }

  getToken() {
    return localStorage.getItem('orgaflow_token');
  }

  async request(endpoint, options = {}) {
    const token = this.getToken();
    const headers = {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    };

    const response = await fetch(`${this.baseUrl}${endpoint}`, {
      ...options,
      headers,
    });

    let data;
    try {
      const text = await response.text();
      data = text ? JSON.parse(text) : {};
    } catch (e) {
      throw new Error('Server returned an invalid response. Make sure the backend is running on port 5000.');
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong');
    }

    return data;
  }

  // ─── Auth ─────────────────────────────
  async register(payload) {
    return this.request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
  }

  async login(payload) {
    return this.request('/auth/login', { method: 'POST', body: JSON.stringify(payload) });
  }

  async googleAuth(credential) {
    return this.request('/auth/google', { method: 'POST', body: JSON.stringify({ credential }) });
  }

  async getProfile() {
    return this.request('/auth/me');
  }

  // ─── Tasks ────────────────────────────
  async getTasks(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/tasks?${query}`);
  }

  async getTaskStats() {
    return this.request('/tasks/stats');
  }

  async createTask(payload) {
    return this.request('/tasks', { method: 'POST', body: JSON.stringify(payload) });
  }

  async updateTask(id, payload) {
    return this.request(`/tasks/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
  }

  async deleteTask(id) {
    return this.request(`/tasks/${id}`, { method: 'DELETE' });
  }

  // ─── Team ─────────────────────────────
  async getTeamMembers(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/team?${query}`);
  }

  async getTeamStats() {
    return this.request('/team/stats');
  }

  async inviteMember(payload) {
    return this.request('/team/invite', { method: 'POST', body: JSON.stringify(payload) });
  }

  async updateMemberRole(id, role) {
    return this.request(`/team/${id}/role`, { method: 'PUT', body: JSON.stringify({ role }) });
  }

  async updateMemberStatus(id, status) {
    return this.request(`/team/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
  }

  // ─── Logs ─────────────────────────────
  async getLogs(params = {}) {
    const query = new URLSearchParams(params).toString();
    return this.request(`/logs?${query}`);
  }
}

const api = new ApiService();
export default api;
