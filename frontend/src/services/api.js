import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  timeout: 120000,
  headers: {
    "Content-Type": "application/json"
  }
});

// API error handling

api.interceptors.response.use(
  (response) => response,

  (error) => {
    if (error.code === "ECONNABORTED") {
      error.message =
        "The cloud server is taking longer to respond. Please try again.";
    } else if (!error.response) {
      error.message =
        "Unable to connect to the CloudWise server. Please try again.";
    }

    return Promise.reject(error);
  }
);

// Cloud Advisor

export const getRecommendation = (data) =>
  api.post("/api/recommend", data);

// Cost Calculator

export const calculateCost = (data) =>
  api.post("/api/calculate", data);

// Provider Comparison

export const compareProviders = (data) =>
  api.post("/api/compare", data);

// Backend Health

export const checkHealth = () =>
  api.get("/health");

export default api;