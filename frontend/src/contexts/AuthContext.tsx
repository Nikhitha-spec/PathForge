'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { authAPI, userAPI } from '@/lib/api';
import { User } from '@/lib/types';

interface AuthContextType {
  user: User | null;
  userData: User | null;
  loading: boolean;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshUserData: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [userData, setUserData] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Load token from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem('auth_token');
    if (storedToken) {
      setToken(storedToken);
      fetchUserData(storedToken);
    } else {
      setLoading(false);
    }
  }, []);

  const fetchUserData = async (authToken: string) => {
    try {
      const response = await fetch('http://127.0.0.1:8000/api/auth/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${authToken}`
        },
        body: JSON.stringify({ token: authToken })
      });

      if (response.ok) {
        const data = await response.json();
        const userId = data.user._id;

        // Now fetch full enriched profile
        const profileResponse = await fetch(`http://127.0.0.1:8000/api/users/${userId}`, {
          headers: {
            'Authorization': `Bearer ${authToken}`
          }
        });

        if (profileResponse.ok) {
          const fullUserData = await profileResponse.json();
          setUserData(fullUserData);
          setUser(fullUserData);
        } else {
          // Fallback to basic user data if profile fetch fails
          setUserData(data.user);
          setUser(data.user);
        }
      } else {
        localStorage.removeItem('auth_token');
        setToken(null);
        setUser(null);
        setUserData(null);
      }
    } catch (error) {
      localStorage.removeItem('auth_token');
      setToken(null);
      setUser(null);
      setUserData(null);
    } finally {
      setLoading(false);
    }
  };

  const refreshUserData = async () => {
    if (token) {
      await fetchUserData(token);
    }
  };

  const register = async (email: string, password: string, name: string) => {
    console.log('📋 Registering user:', email);
    const response = await authAPI.register({ email, password, name });
    console.log('✅ Registration successful, received token:', response.access_token ? `${response.access_token.substring(0, 20)}...` : 'NONE');

    // Store token
    localStorage.setItem('auth_token', response.access_token);
    console.log('💾 Token saved to localStorage');
    setToken(response.access_token);
    console.log('📝 Token state updated');

    // Set user data
    setUser(response.user);
    setUserData(response.user);
    console.log('👤 User data set:', response.user.email);
  };

  const login = async (email: string, password: string) => {
    console.log('🔐 Logging in user:', email);
    const response = await authAPI.login({ email, password });
    console.log('✅ Login successful, received token:', response.access_token ? `${response.access_token.substring(0, 20)}...` : 'NONE');

    // Store token
    localStorage.setItem('auth_token', response.access_token);
    console.log('💾 Token saved to localStorage');
    setToken(response.access_token);
    console.log('📝 Token state updated');

    // Set user data
    setUser(response.user);
    setUserData(response.user);
    console.log('👤 User data set:', response.user.email);
  };

  const logout = async () => {
    // Clear token and user data
    localStorage.removeItem('auth_token');
    setToken(null);
    setUser(null);
    setUserData(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        userData,
        loading,
        token,
        login,
        register,
        logout,
        refreshUserData
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
