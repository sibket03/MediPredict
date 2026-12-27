import axios from 'axios';

const API_BASE_URL = '/api/v1';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Intercept requests to attach Bearer Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('medipredict_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Auth Services
export const authService = {
  login: async (email, password) => {
    const response = await api.post('/auth/login', { email, password });
    return response.data;
  },
  registerPatient: async (data) => {
    const response = await api.post('/auth/register/patient', data);
    return response.data;
  },
  registerDoctor: async (data) => {
    const response = await api.post('/auth/register/doctor', data);
    return response.data;
  },
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email });
    return response.data;
  },
  resetPassword: async (token, new_password) => {
    const response = await api.post('/auth/reset-password', { token, new_password });
    return response.data;
  },
  uploadAvatar: async (formData) => {
    const response = await api.post('/auth/upload-avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return response.data;
  }
};

// User Profile Services
export const userService = {
  getProfile: async () => {
    const response = await api.get('/users/me');
    return response.data;
  },
  updateProfile: async (data) => {
    const response = await api.put('/users/me', data);
    return response.data;
  }
};

// Prediction Services
export const predictionService = {
  predictDiabetes: async (data) => {
    const response = await api.post('/predict/diabetes', data);
    return response.data;
  },
  predictBreastCancer: async (data) => {
    const response = await api.post('/predict/cancer/breast', data);
    return response.data;
  },
  predictLungCancer: async (data) => {
    const response = await api.post('/predict/cancer/lung', data);
    return response.data;
  },
  predictOralCancer: async (data) => {
    const response = await api.post('/predict/cancer/oral', data);
    return response.data;
  },
  predictSkinCancer: async (data) => {
    const response = await api.post('/predict/cancer/skin', data);
    return response.data;
  },
  predictCervicalCancer: async (data) => {
    const response = await api.post('/predict/cancer/cervical', data);
    return response.data;
  },
  getHistory: async (type = '', search = '') => {
    const response = await api.get('/history', { params: { prediction_type: type, search } });
    return response.data;
  },
  getHistoryDetail: async (id) => {
    const response = await api.get(`/history/${id}`);
    return response.data;
  },
  deleteHistory: async (id) => {
    const response = await api.delete(`/history/${id}`);
    return response.data;
  },
  downloadPDF: async (id) => {
    const response = await api.get(`/pdf/generate/${id}`, {
      responseType: 'blob',
    });
    const blob = new Blob([response.data], { type: 'application/pdf' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MediPredict_Clinical_Report_${id}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  }
};

// Health Tools Services
export const healthService = {
  calculateBMI: async (data) => {
    const response = await api.post('/health/bmi', data);
    return response.data;
  },
  getDietPlan: async (data) => {
    const response = await api.post('/health/diet-plan', data);
    return response.data;
  },
  logWater: async (amount_ml, daily_goal_ml = 2500) => {
    const response = await api.post('/health/water/log', { amount_ml, daily_goal_ml });
    return response.data;
  },
  getTodayWater: async () => {
    const response = await api.get('/health/water/today');
    return response.data;
  },
  queryChatbot: async (message) => {
    const response = await api.post('/chatbot/query', { message });
    return response.data;
  }
};

// Doctor Portal Services
export const doctorService = {
  getPatients: async (search = '') => {
    const response = await api.get('/doctor/patients', { params: { search } });
    return response.data;
  },
  getPatientReports: async (patientId) => {
    const response = await api.get(`/doctor/patient-reports/${patientId}`);
    return response.data;
  },
  addNote: async (data) => {
    const response = await api.post('/doctor/add-note', data);
    return response.data;
  },
  deletePatientReport: async (reportId) => {
    const response = await api.delete(`/doctor/patient-reports/${reportId}`);
    return response.data;
  }
};

// Admin Portal Services
export const adminService = {
  getStats: async () => {
    const response = await api.get('/admin/stats');
    return response.data;
  },
  getUsers: async (role = '') => {
    const response = await api.get('/admin/users', { params: { role } });
    return response.data;
  },
  approveDoctor: async (doctorId) => {
    const response = await api.put(`/admin/doctors/${doctorId}/approve`);
    return response.data;
  },
  rejectDoctor: async (doctorId) => {
    const response = await api.put(`/admin/doctors/${doctorId}/reject`);
    return response.data;
  },
  deleteUser: async (userId) => {
    const response = await api.delete(`/admin/users/${userId}`);
    return response.data;
  },
  deleteReport: async (reportId) => {
    const response = await api.delete(`/admin/reports/${reportId}`);
    return response.data;
  }
};

// Messaging Services (Doctor-Patient Chat)
export const messageService = {
  getContacts: async () => {
    const response = await api.get('/messages/contacts');
    return response.data;
  },
  getThread: async (otherUserId) => {
    const response = await api.get(`/messages/thread/${otherUserId}`);
    return response.data;
  },
  sendMessage: async (receiverId, content) => {
    const response = await api.post('/messages/send', { receiver_id: receiverId, content });
    return response.data;
  },
  requestAppointment: async (doctorId, preferredDate, preferredTime, reason) => {
    const response = await api.post('/messages/request-appointment', {
      doctor_id: doctorId,
      preferred_date: preferredDate,
      preferred_time: preferredTime,
      reason: reason
    });
    return response.data;
  }
};

export default api;
