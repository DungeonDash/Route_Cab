import axios from 'axios';
import { useSyncExternalStore } from 'react';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
  timeout: 30000,
});

let requestId = 0;
const pending = new Map();
const listeners = new Set();
let snapshot = { loading: false, slow: false };

function publish() {
  snapshot = {
    loading: pending.size > 0,
    slow: [...pending.values()].some((item) => item.slow),
  };
  listeners.forEach((listener) => listener());
}

function finishRequest(config) {
  const id = config?.metadata?.requestId;
  if (id && pending.has(id)) {
    clearTimeout(pending.get(id).timer);
    pending.delete(id);
    publish();
  }
}

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cab_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  const id = ++requestId;
  const timer = setTimeout(() => {
    const item = pending.get(id);
    if (item) {
      item.slow = true;
      publish();
    }
  }, 5000);
  config.metadata = { ...(config.metadata || {}), requestId: id };
  pending.set(id, { timer, slow: false });
  publish();
  return config;
});

api.interceptors.response.use(
  (response) => { finishRequest(response.config); return response; },
  (error) => {
    finishRequest(error.config);
    if (error.response?.status === 401 && !String(error.config?.url || '').includes('/auth/login')) {
      localStorage.removeItem('cab_token');
      window.dispatchEvent(new Event('cab:unauthorized'));
    }
    return Promise.reject(error);
  },
);

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function getSnapshot() { return snapshot; }
export function useApiStatus() {
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export function getApiError(error) {
  const data = error?.response?.data;
  if (data?.fieldErrors && Object.keys(data.fieldErrors).length) {
    return Object.values(data.fieldErrors).join(' ');
  }
  return data?.message || error?.message || 'Something went wrong. Please try again.';
}
