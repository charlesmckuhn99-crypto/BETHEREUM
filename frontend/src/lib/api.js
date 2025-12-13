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
  },

  // Documents
  generateDocument: async (transactionId, documentType) => {
    const response = await axios.post(
      `${API}/documents/generate`,
      { transaction_id: transactionId, document_type: documentType },
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  getDocument: async (documentId) => {
    const response = await axios.get(`${API}/documents/${documentId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  downloadDocument: async (documentId) => {
    const response = await axios.get(`${API}/documents/${documentId}/download`, {
      headers: getAuthHeader(),
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `document_${documentId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  signDocument: async (documentId, action, signature, comments) => {
    const response = await axios.post(
      `${API}/documents/${documentId}/sign`,
      { document_id: documentId, action, signature, comments },
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  getTransactionDocuments: async (transactionId) => {
    const response = await axios.get(`${API}/documents/transaction/${transactionId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Payments
  createCheckoutSession: async (transactionId, amount, currency, description) => {
    const origin = window.location.origin;
    const response = await axios.post(
      `${API}/payments/checkout/session`,
      { transaction_id: transactionId, amount, currency, description },
      { headers: { ...getAuthHeader(), origin } }
    );
    return response.data;
  },

  getCheckoutStatus: async (sessionId) => {
    const response = await axios.get(`${API}/payments/checkout/status/${sessionId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Instrument types
  getInstrumentTypes: async () => {
    const response = await axios.get(`${API}/instrument-types`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Admin Transfer & Warehouse Receipts
  transferCollateral: async (collateralId, toUserId, entityType, purpose) => {
    const response = await axios.post(
      `${API}/admin/transfer-collateral`,
      {
        collateral_id: collateralId,
        to_user_id: toUserId,
        to_entity_type: entityType,
        purpose
      },
      { headers: getAuthHeader() }
    );
    return response.data;
  },

  getWarehouseReceipts: async () => {
    const response = await axios.get(`${API}/warehouse-receipts`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getWarehouseReceipt: async (receiptId) => {
    const response = await axios.get(`${API}/warehouse-receipts/${receiptId}`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  downloadWarehouseReceipt: async (receiptId) => {
    const response = await axios.get(`${API}/warehouse-receipts/${receiptId}/download`, {
      headers: getAuthHeader(),
      responseType: 'blob'
    });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `warehouse_receipt_${receiptId}.pdf`);
    document.body.appendChild(link);
    link.click();
    link.remove();
  },

  // Marketplace Trading
  createTradeOrder: async (orderData) => {
    const response = await axios.post(`${API}/marketplace/orders`, orderData, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getMarketplaceOrders: async () => {
    const response = await axios.get(`${API}/marketplace/orders`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  executeTrade: async (orderId) => {
    const response = await axios.post(`${API}/marketplace/orders/${orderId}/execute`, {}, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  // Account Balance
  getAccountBalance: async () => {
    const response = await axios.get(`${API}/account/balance`, {
      headers: getAuthHeader()
    });
    return response.data;
  },

  getUserTrades: async () => {
    const response = await axios.get(`${API}/account/trades`, {
      headers: getAuthHeader()
    });
    return response.data;
  }
};