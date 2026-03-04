import api from './api';

const userService = {
  addUser: async (adminId, userData) => {
    const response = await api.post(`/admin/add-user/${adminId}`, userData);
    return response.data;
  },

  getAllUsers: async () => {
    const response = await api.get('/users');
    return response.data;
  },

  getUsersByRole: async (role) => {
    const response = await api.get(`/users/role/${role}`);
    return response.data;
  },

  deleteUser: async (adminId, userId) => {
  const response = await api.delete(`/admin/delete-user/${adminId}/${userId}`);
  return response.data;
}
};

export default userService;