import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json"
  }
});

export const getRecommendation = (data) =>
  api.post("/api/recommend", data);

export const calculateCost = (data) =>
  api.post("/api/calculate", data);

export const compareProviders = (data) =>
  api.post("/api/compare", data);

export const checkHealth = () =>
  api.get("/health");

export default api;