import axios from 'axios';

const TOKEN_KEY = 'skillswap_token';

// The token is kept in localStorage so a page reload stays logged in.
// Trade-off: any script running on the page could read it (XSS risk). React
// escapes rendered text by default, which is the main protection here.
export const tokenStore = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

const api = axios.create({ baseURL: '/api' });

// Runs before every request: attach the JWT in the Authorization header.
api.interceptors.request.use((config) => {
  const token = tokenStore.get();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// AuthContext registers what should happen when the session stops being valid.
let onUnauthorized = () => {};
export function setUnauthorizedHandler(handler) {
  onUnauthorized = handler;
}

// Runs after every response: a 401 on a request that carried a token means it
// expired or the account was removed, so log out. (A wrong password on the
// login form is also a 401, but no token is stored then.)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && tokenStore.get()) onUnauthorized();
    return Promise.reject(error);
  }
);

// Turns any request error into a sentence that can be shown to the user.
export function getErrorMessage(error) {
  return error.response?.data?.message || 'Could not reach the server. Please try again.';
}

export default api;
