/**
 * AttendEase API Client
 * Shared utility for all frontend pages to communicate with the backend.
 * Include this file via <script src="api.js"></script> in every HTML page.
 */
const API_BASE = window.location.origin + '/api/v1';

const AttendEaseAPI = {
  // ─── Token Management ───────────────────────────────
  getToken() {
    return localStorage.getItem('accessToken');
  },
  setTokens(accessToken, refreshToken) {
    localStorage.setItem('accessToken', accessToken);
    if (refreshToken) localStorage.setItem('refreshToken', refreshToken);
  },
  clearTokens() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    localStorage.removeItem('user');
  },
  getUser() {
    const u = localStorage.getItem('user');
    return u ? JSON.parse(u) : null;
  },
  setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  },

  // ─── Auth Guard ─────────────────────────────────────
  requireAuth() {
    if (!this.getToken()) {
      window.location.href = 'index.html';
      return false;
    }
    return true;
  },

  // ─── Core HTTP Helper ───────────────────────────────
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const headers = { 'Content-Type': 'application/json', ...options.headers };
    const token = this.getToken();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    try {
      const res = await fetch(url, { ...options, headers });
      const data = await res.json();
      if (res.status === 401) {
        this.clearTokens();
        window.location.href = 'index.html';
        return null;
      }
      return data;
    } catch (err) {
      console.error('API request failed:', err);
      return { success: false, message: 'Network error. Is the server running?' };
    }
  },

  // ─── Auth ──────────────────────────────────────────
  async login(email, password) {
    const data = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
    if (data && data.success) {
      this.setTokens(data.data.accessToken, data.data.refreshToken);
      this.setUser(data.data.user);
    }
    return data;
  },

  async register(payload) {
    const data = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
    if (data && data.success) {
      this.setTokens(data.data.accessToken, data.data.refreshToken);
      this.setUser(data.data.user);
    }
    return data;
  },

  async logout() {
    const refreshToken = localStorage.getItem('refreshToken');
    await this.request('/auth/logout', {
      method: 'POST',
      body: JSON.stringify({ refreshToken })
    });
    this.clearTokens();
    window.location.href = 'index.html';
  },

  async getMe() {
    return this.request('/auth/me');
  },

  // ─── Dashboard ──────────────────────────────────────
  async getDashboard(role = 'admin') {
    return this.request(`/dashboard/${role}`);
  },
  async getSmartInsights() {
    return this.request('/analytics/smart-insights');
  },

  // ─── Students ───────────────────────────────────────
  async getStudents(params = '') {
    return this.request(`/students${params ? '?' + params : ''}`);
  },
  async createStudent(payload) {
    return this.request('/students', { method: 'POST', body: JSON.stringify(payload) });
  },
  async deleteStudent(id) {
    return this.request(`/students/${id}`, { method: 'DELETE' });
  },

  // ─── Attendance ─────────────────────────────────────
  async getClassAttendance(classId, params = '') {
    return this.request(`/attendance/class/${classId}${params ? '?' + params : ''}`);
  },
  async getStudentAttendance(studentId) {
    return this.request(`/attendance/student/${studentId}`);
  },
  async markAttendance(payload) {
    return this.request('/attendance', { method: 'POST', body: JSON.stringify(payload) });
  },
};
