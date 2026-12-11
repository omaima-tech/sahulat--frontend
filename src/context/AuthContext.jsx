import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { getStoredToken, sahulatApi, setStoredToken } from '../lib/sahulatApi';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => getStoredToken());
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);

  const refreshProfile = useCallback(async (overrideToken) => {
    const activeToken = overrideToken ?? getStoredToken();
    try {
      // Uses HttpOnly session cookie (backed by MongoDB Session collection) or active in-memory Bearer token
      const res = await sahulatApi.me(activeToken);
      const loadedUser = res.user || res;
      const restoredToken = res.token || activeToken;
      if (restoredToken) {
        setStoredToken(restoredToken);
        setToken(restoredToken);
      }
      setUser(loadedUser);
      return loadedUser;
    } catch (err) {
      if (err.status === 401 || err.status === 403) {
        setStoredToken(null);
        setToken(null);
        setUser(null);
      }
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, []);

  useEffect(() => {
    void refreshProfile();
  }, [refreshProfile]);

  const applyAuthSuccess = async (res) => {
    const nextToken = res.token || res.accessToken;
    if (!nextToken) {
      throw new Error('Authentication succeeded without a JWT token.');
    }
    setStoredToken(nextToken);
    setToken(nextToken);
    if (res.user) {
      setUser(res.user);
      return res.user;
    }
    return refreshProfile(nextToken);
  };

  const login = async ({ email, password }) => {
    const res = await sahulatApi.login({ email, password });
    return applyAuthSuccess(res);
  };

  const register = async ({ name, email, password, role, phone, area }) => {
    const res = await sahulatApi.register({ name, email, password, role, phone, area });
    return applyAuthSuccess(res);
  };

  const registerAdmin = async ({ name, email, password, inviteCode }) => {
    const res = await sahulatApi.registerAdmin({
      name,
      email,
      password,
      inviteCode,
      adminInviteCode: inviteCode,
    });
    return applyAuthSuccess(res);
  };

  const logout = async () => {
    try {
      await sahulatApi.logout();
    } catch {
      // Clear local session state even if network request fails
    } finally {
      setStoredToken(null);
      setToken(null);
      setUser(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        authLoading,
        login,
        register,
        registerAdmin,
        logout,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used inside AuthProvider');
  }
  return ctx;
}
