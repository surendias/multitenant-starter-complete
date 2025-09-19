import axios from "axios";

const baseURL = import.meta.env.VITE_API_URL || "http://localhost:4000/api";

export const api = axios.create({ baseURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  const orgId = localStorage.getItem("orgId");
  if (token) config.headers["Authorization"] = `Bearer ${token}`;
  if (orgId) config.headers["X-Org-Id"] = orgId;
  return config;
});
