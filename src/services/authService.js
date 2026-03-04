import api from './api';

const authService = {
  login: async (credentials) => {
    try {
      const response = await api.post('/login', credentials);
      if (response.data) {
        localStorage.setItem('user', JSON.stringify(response.data));
      }
      return response.data;
    } catch (error) {
      throw error;
    }
  },

  logout: () => {
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    return JSON.parse(localStorage.getItem('user'));
  },

  isAuthenticated: () => {
    const user = localStorage.getItem('user');
    return !!user;
  },

  hasRole: (role) => {
    const user = JSON.parse(localStorage.getItem('user'));
    return user && user.role === role;
  }
};

export default authService;