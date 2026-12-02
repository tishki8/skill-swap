import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import api, { setUnauthorizedHandler, tokenStore } from '../api/axios';

// One shared source of truth for "who is logged in", so pages do not have to
// pass the user down through props.
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  // Stays true while a saved token is being checked, so protected routes do
  // not redirect to /login before we know the answer.
  const [loading, setLoading] = useState(() => Boolean(tokenStore.get()));

  // Logout is client-side only: JWTs are stateless, so we forget the token.
  const logout = useCallback(() => {
    tokenStore.clear();
    setUser(null);
  }, []);

  useEffect(() => {
    setUnauthorizedHandler(logout);
    if (!tokenStore.get()) return;
    api.get('/auth/me')
      .then((res) => setUser(res.data.user))
      .catch(() => {}) // a 401 is already handled by the interceptor
      .finally(() => setLoading(false));
  }, [logout]);

  async function login(email, password) {
    const { data } = await api.post('/auth/login', { email, password });
    tokenStore.set(data.token);
    setUser(data.user);
  }

  // The API issues tokens only at login, so register and then log in.
  async function register(name, email, password) {
    await api.post('/auth/register', { name, email, password });
    await login(email, password);
  }

  return (
    <AuthContext.Provider value={{ user, setUser, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
