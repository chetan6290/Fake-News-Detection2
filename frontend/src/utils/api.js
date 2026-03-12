import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL || "/api";

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
  headers: { "Content-Type": "application/json" },
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const message =
      error.response?.data?.detail ||
      error.response?.data?.error ||
      error.message ||
      "Request failed";
    return Promise.reject(new Error(message));
  }
);

export const predictNews = async ({ headline, text, source_url }) => {
  const res = await api.post("/predict-news", { headline, text, source_url });
  return res.data;
};

export const predictUrl = async (url) => {
  const res = await api.post("/predict-url", { url });
  return res.data;
};

export const getHistory = async (page = 1, limit = 10, label = null) => {
  const params = { page, limit };
  if (label) params.label = label;
  const res = await api.get("/history", { params });
  return res.data;
};

export const getStats = async () => {
  const res = await api.get("/stats");
  return res.data;
};

export const deleteRecord = async (id) => {
  const res = await api.delete(`/history/${id}`);
  return res.data;
};

export const healthCheck = async () => {
  const res = await api.get("/health");
  return res.data;
};

export default api;
