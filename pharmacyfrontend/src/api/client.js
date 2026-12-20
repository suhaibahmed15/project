import axios from "axios";
import {
  clearRealSessionStorage,
  isDemoEmail,
  isDemoModeActive
} from "../utils/authSession.js";
import { demoStore } from "../data/demoStore.js";

const API_BASE_URL = import.meta.env?.VITE_API_BASE_URL || "https://localhost:7092/api";

export const client = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json"
  }
});

// Automatically attach JWT token in Real Mode; block any accidental backend request in Demo Mode
client.interceptors.request.use((config) => {
  if (isDemoModeActive()) {
    return Promise.reject(
      new Error("Demo Mode is active. Real backend API calls are disabled.")
    );
  }

  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 Unauthorized globally (Real Mode only)
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!isDemoModeActive() && error.response?.status === 401) {
      clearRealSessionStorage();
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

function withMode(demoFn, realFn) {
  return (...args) => {
    if (isDemoModeActive()) {
      return demoFn(...args);
    }
    return realFn(...args);
  };
}

// Auth endpoints (Real Mode only — Demo Mode never calls the backend)
export const authApi = {
  login: (credentials) => {
    if (isDemoEmail(credentials?.email)) {
      return Promise.reject(
        new Error("Demo credentials must authenticate in Demo Mode without calling the backend.")
      );
    }
    return client.post("/Auth/login", credentials);
  }
};

// Medicines endpoints
export const medicinesApi = {
  getAll: withMode(
    (params) => demoStore.medicines.getAll(params),
    (params) => client.get("/Medicine", { params })
  ),
  getById: withMode(
    (id) => demoStore.medicines.getById(id),
    (id) => client.get(`/Medicine/${id}`)
  ),
  create: withMode(
    (data) => demoStore.medicines.create(data),
    (data) => client.post("/Medicine", data)
  ),
  update: withMode(
    (id, data) => demoStore.medicines.update(id, data),
    (id, data) => client.put(`/Medicine/${id}`, data)
  ),
  delete: withMode(
    (id) => demoStore.medicines.delete(id),
    (id) => client.delete(`/Medicine/${id}`)
  )
};

// Categories endpoints (for dropdowns and filtering)
export const categoriesApi = {
  getAll: withMode(
    (params) => demoStore.categories.getAll(params),
    (params) => client.get("/Category", { params })
  ),
  getById: withMode(
    (id) => demoStore.categories.getById(id),
    (id) => client.get(`/Category/${id}`)
  ),
  create: withMode(
    (data) => demoStore.categories.create(data),
    (data) => client.post("/Category", data)
  ),
  update: withMode(
    (id, data) => demoStore.categories.update(id, data),
    (id, data) => client.put(`/Category/${id}`, data)
  ),
  delete: withMode(
    (id) => demoStore.categories.delete(id),
    (id) => client.delete(`/Category/${id}`)
  )
};

// Batches endpoints
export const batchesApi = {
  getAll: withMode(
    () => demoStore.batches.getAll(),
    (params) => client.get("/Batch", { params })
  ),
  getById: withMode(
    (id) => demoStore.batches.getById(id),
    (id) => client.get(`/Batch/${id}`)
  ),
  getByMedicine: withMode(
    (medicineId) => demoStore.batches.getByMedicine(medicineId),
    (medicineId) => client.get(`/Batch/medicine/${medicineId}`)
  ),
  create: withMode(
    (data) => demoStore.batches.create(data),
    (data) => client.post("/Batch", data)
  ),
  update: withMode(
    (id, data) => demoStore.batches.update(id, data),
    (id, data) => client.put(`/Batch/${id}`, data)
  ),
  delete: withMode(
    (id) => demoStore.batches.delete(id),
    (id) => client.delete(`/Batch/${id}`)
  )
};

// Suppliers endpoints
export const suppliersApi = {
  getAll: withMode(
    (params) => demoStore.suppliers.getAll(params),
    (params) => client.get("/Supplier", { params })
  ),
  getById: withMode(
    (id) => demoStore.suppliers.getById(id),
    (id) => client.get(`/Supplier/${id}`)
  ),
  create: withMode(
    (data) => demoStore.suppliers.create(data),
    (data) => client.post("/Supplier", data)
  ),
  update: withMode(
    (id, data) => demoStore.suppliers.update(id, data),
    (id, data) => client.put(`/Supplier/${id}`, data)
  ),
  delete: withMode(
    (id) => demoStore.suppliers.delete(id),
    (id) => client.delete(`/Supplier/${id}`)
  )
};

// Purchases endpoints
export const purchasesApi = {
  getAll: withMode(
    () => demoStore.purchases.getAll(),
    (params) => client.get("/Purchase", { params })
  ),
  getById: withMode(
    (id) => demoStore.purchases.getById(id),
    (id) => client.get(`/Purchase/${id}`)
  ),
  create: withMode(
    (data) => demoStore.purchases.create(data),
    (data) => client.post("/Purchase", data)
  ),
  delete: withMode(
    (id) => demoStore.purchases.delete(id),
    (id) => client.delete(`/Purchase/${id}`)
  )
};

// Stock Transactions endpoints
export const stockTransactionsApi = {
  getAll: withMode(
    () => demoStore.stockTransactions.getAll(),
    (params) => client.get("/StockTransaction", { params })
  ),
  getById: withMode(
    (id) => demoStore.stockTransactions.getById(id),
    (id) => client.get(`/StockTransaction/${id}`)
  ),
  create: withMode(
    (data) => demoStore.stockTransactions.create(data),
    (data) => client.post("/StockTransaction", data)
  )
};

// Alerts endpoints
export const alertsApi = {
  getAll: withMode(
    () => demoStore.alerts.getAll(),
    (params) => client.get("/Alert", { params })
  ),
  getById: withMode(
    (id) => demoStore.alerts.getById(id),
    (id) => client.get(`/Alert/${id}`)
  ),
  markAsRead: withMode(
    (id) => demoStore.alerts.markAsRead(id),
    (id) => client.put(`/Alert/${id}/read`)
  ),
  resolve: withMode(
    (id) => demoStore.alerts.resolve(id),
    (id) => client.put(`/Alert/${id}/resolve`)
  ),
  create: withMode(
    (data) => demoStore.alerts.create(data),
    (data) => client.post("/Alert", data)
  ),
  checkExpiry: withMode(
    () => demoStore.alerts.checkExpiry(),
    () => client.post("/Alert/check-expiry")
  )
};

// Dashboard endpoints
export const dashboardApi = {
  getSummary: withMode(
    () => demoStore.dashboard.getSummary(),
    () => client.get("/Dashboard/summary")
  )
};

// Intelligence / Prediction endpoints
export const intelligenceApi = {
  getAll: withMode(
    () => demoStore.intelligence.getAll(),
    () => client.get("/Intelligence")
  ),
  getById: withMode(
    (id) => demoStore.intelligence.getById(id),
    (id) => client.get(`/Intelligence/${id}`)
  ),
  create: withMode(
    (data) => demoStore.intelligence.create(data),
    (data) => client.post("/Intelligence", data)
  ),
  evaluate: withMode(
    (data) => demoStore.intelligence.evaluate(data),
    (data) => client.post("/Intelligence/evaluate", data)
  )
};

// User Management endpoints
export const usersApi = {
  getAll: withMode(
    () => demoStore.users.getAll(),
    () => client.get("/User")
  ),
  getById: withMode(
    (id) => demoStore.users.getById(id),
    (id) => client.get(`/User/${id}`)
  ),
  create: withMode(
    (data) => demoStore.users.create(data),
    (data) => client.post("/User", data)
  ),
  assignRole: withMode(
    (id, roleData) => demoStore.users.assignRole(id, roleData),
    (id, roleData) => client.post(`/User/${id}/role`, roleData)
  ),
  delete: withMode(
    (id) => demoStore.users.delete(id),
    (id) => client.delete(`/User/${id}`)
  )
};

// Role Management endpoints
export const rolesApi = {
  getAll: withMode(
    () => demoStore.roles.getAll(),
    () => client.get("/Role")
  ),
  create: withMode(
    (data) => demoStore.roles.create(data),
    (data) => client.post("/Role", data)
  ),
  delete: withMode(
    (roleId) => demoStore.roles.delete(roleId),
    (roleId) => client.delete(`/Role/${roleId}`)
  )
};

// Helper for readable error messages
export function getErrorMessage(error) {
  if (error?.response?.data?.message) return error.response.data.message;
  if (typeof error?.response?.data === "string") return error.response.data;
  if (error?.response?.data?.title) return error.response.data.title;
  if (error?.code === "ERR_NETWORK" || error?.message === "Network Error") {
    return "Network Error";
  }
  if (error?.message) return error.message;
  return "An unexpected error occurred.";
}

export default client;
