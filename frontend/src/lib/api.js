import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const api = {
  // Transactions
  getTransactions: async () => {
    const response = await axios.get(`${API}/transactions`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getTransaction: async (id) => {
    const response = await axios.get(`${API}/transactions/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  createTransaction: async (data) => {
    const response = await axios.post(`${API}/transactions`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  updateTransactionStatus: async (id, status) => {
    const response = await axios.patch(
      `${API}/transactions/${id}/status?status=${status}`,
      {},
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  // Collateral
  getCollateral: async () => {
    const response = await axios.get(`${API}/collateral`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getCollateralById: async (id) => {
    const response = await axios.get(`${API}/collateral/${id}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  createCollateral: async (data) => {
    const response = await axios.post(`${API}/collateral`, data, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Dashboard
  getDashboardStats: async () => {
    const response = await axios.get(`${API}/dashboard/stats`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Users (admin only)
  getUsers: async () => {
    const response = await axios.get(`${API}/users`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};