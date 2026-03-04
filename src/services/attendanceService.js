import api from './api';

const attendanceService = {
  createAttendance: async (studentId) => {
    const response = await api.post(`/attendance/create/${studentId}`);
    return response.data;
  },

  updateAttendance: async (facultyId, studentId, total, attended) => {
    const response = await api.put(
      `/attendance/update/${facultyId}/${studentId}?total=${total}&attended=${attended}`
    );
    return response.data;
  },

  viewAttendance: async (studentId) => {
    try {
      const response = await api.get(`/attendance/view/${studentId}`);
      return response.data;
    } catch (error) {
      // if backend returns 404 or 500 due to missing record, just return null
      if (error.response && (error.response.status === 404 || error.response.status === 500)) {
        return null;
      }
      // rethrow other errors to be handled by interceptor
      throw error;
    }
  }
};

export default attendanceService;