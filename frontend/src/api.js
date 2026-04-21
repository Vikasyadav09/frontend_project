import axios from "axios";

const api = axios.create({
  baseURL: "http://127.0.0.1:8000"
});

// Auto attach token
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("idToken");
  if (token) {
    config.headers.Authorization =` Bearer ${token}`;
  }
  return config;
});

export default api;