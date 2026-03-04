import api from './api';

const leaveService = {
  applyLeave: async (studentId, leaveData) => {
    const response = await api.post(`/leave/apply/${studentId}`, leaveData);
    return response.data;
  },

  getStudentLeaves: async (studentId) => {
    const response = await api.get(`/leave/history/${studentId}`);
    return response.data;
  },

  getPendingLeaves: async () => {
    const response = await api.get('/leave/pending');
    return response.data;
  },

  updateLeaveStatus: async (facultyId, leaveId, status) => {
    const response = await api.put(
      `/leave/update/${facultyId}/${leaveId}?status=${status}`
    );
    return response.data;
  }
};

export default leaveService;