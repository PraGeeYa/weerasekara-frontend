import { createContext, useCallback, useContext, useEffect, useState } from 'react';

const AuthContext = createContext(null);

const readAuth = () => {
  const token = localStorage.getItem('token');
  if (!token) return { token: null, user: null };
  let user;
  try {
    user = JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    user = null;
  }
  if (!user) {
    user = { email: localStorage.getItem('email'), role: localStorage.getItem('userRole') };
  }
  return { token, user };
};

export const AuthProvider = ({ children }) => {
  const [auth, setAuth] = useState(readAuth);

  useEffect(() => {
    const sync = () => setAuth(readAuth());
    window.addEventListener('auth-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('auth-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const login = useCallback((token, user) => {
    localStorage.setItem('token', token);
    localStorage.setItem('email', user.email);
    localStorage.setItem('userRole', user.role);
    localStorage.setItem('user', JSON.stringify(user));
    setAuth({ token, user });
  }, []);

  const updateUser = useCallback((user) => {
    localStorage.setItem('user', JSON.stringify(user));
    setAuth((a) => ({ ...a, user }));
  }, []);

  const logout = useCallback(() => {
    ['token', 'email', 'userRole', 'user'].forEach((k) => localStorage.removeItem(k));
    setAuth({ token: null, user: null });
  }, []);

  // Log out automatically after 15 minutes without activity.
  useEffect(() => {
    if (!auth.token) return undefined;
    let timer;
    const reset = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        logout();
        alert('You were logged out after 15 minutes of inactivity. 🔒');
      }, 15 * 60 * 1000);
    };
    const events = ['mousemove', 'keydown', 'mousedown', 'scroll', 'touchstart'];
    events.forEach((e) => window.addEventListener(e, reset));
    reset();
    return () => {
      clearTimeout(timer);
      events.forEach((e) => window.removeEventListener(e, reset));
    };
  }, [auth.token, logout]);

  const role = auth.user?.role;
  const value = {
    ...auth,
    isLoggedIn: Boolean(auth.token),
    isAdmin: role === 'admin' || role === 'employee',
    displayName: auth.user?.name || (auth.user?.email ? auth.user.email.split('@')[0] : 'Customer'),
    login,
    logout,
    updateUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);
