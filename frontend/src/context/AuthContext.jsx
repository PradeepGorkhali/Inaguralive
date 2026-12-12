import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { apiRequest, setAuthToken } from '../services/api.js';
import { signInWithGooglePopup, signOutFirebase } from '../services/firebaseClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);
  const [bootstrapStatus, setBootstrapStatus] = useState({
    needsBootstrap: false,
    firebaseEnabled: false,
  });

  const refreshMe = useCallback(async () => {
    try {
      const [statusData, meData] = await Promise.all([
        apiRequest('/api/auth/bootstrap-status').catch(() => ({
          needsBootstrap: false,
          firebaseEnabled: false,
        })),
        apiRequest('/api/auth/me').catch(() => null),
      ]);
      setBootstrapStatus(statusData);
      if (meData && meData.user) {
        setUser(meData.user);
        setOrganization(meData.organization || null);
      } else {
        setUser(null);
        setOrganization(null);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshMe();
  }, [refreshMe]);

  const login = async (email, password) => {
    const data = await apiRequest('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    if (data.token) setAuthToken(data.token);
    setUser(data.user);
    setOrganization(data.organization || null);
    setBootstrapStatus((prev) => ({ ...prev, needsBootstrap: false }));
    return data.user;
  };

  const bootstrapAdmin = async ({ name, email, password }) => {
    const data = await apiRequest('/api/auth/bootstrap', {
      method: 'POST',
      body: JSON.stringify({ name, email, password }),
    });
    if (data.token) setAuthToken(data.token);
    setUser(data.user);
    setOrganization(null);
    setBootstrapStatus((prev) => ({ ...prev, needsBootstrap: false }));
    return data.user;
  };

  const loginWithFirebase = async () => {
    const idToken = await signInWithGooglePopup();
    const data = await apiRequest('/api/auth/firebase', {
      method: 'POST',
      body: JSON.stringify({ idToken }),
    });
    if (data.token) setAuthToken(data.token);
    setUser(data.user);
    setOrganization(data.organization || null);
    setBootstrapStatus((prev) => ({ ...prev, needsBootstrap: false }));
    return data.user;
  };

  const logout = async () => {
    try {
      await apiRequest('/api/auth/logout', { method: 'POST' });
    } catch {
      // ignore
    }
    try {
      await signOutFirebase();
    } catch {
      // ignore
    }
    setAuthToken('');
    setUser(null);
    setOrganization(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        organization,
        setOrganization,
        loading,
        bootstrapStatus,
        login,
        bootstrapAdmin,
        loginWithFirebase,
        logout,
        refreshMe,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
