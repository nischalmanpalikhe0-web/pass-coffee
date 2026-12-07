import axios from "axios";

export const TOKEN_KEY = "pass-coffee-admin-token";

const api = axios.create({ baseURL: "/api" });

api.interceptors.request.use((config) => {
  const token = sessionStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const fetcher = (url) => api.get(url).then((res) => res.data);

export function errorMessage(error, fallback = "Something went wrong") {
  return error?.response?.data?.error || fallback;
}

export function formatWon(amount) {
  return `₩${Number(amount || 0).toLocaleString("ko-KR")}`;
}

export default api;
