'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { apiFetch } from './api-url';

export type Role = 'ADMIN' | 'INSTRUCTOR' | 'STUDENT';
export type AccountStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'INACTIVE' | 'SUSPENDED';

export interface User {
  id: string;
  email: string;
  name?: string | null;
  firstName?: string;
  lastName?: string;
  role: Role;
  status?: AccountStatus;
}

type Ctx = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  logout: () => Promise<void>;
  hasRole: (...roles: Role[]) => boolean;
};

const AuthContext = createContext<Ctx | undefined>(undefined);

async function getErrorMessage(response: Response, fallback: string): Promise<string> {
  try {
    const body = await response.json();
    if (Array.isArray(body.message)) return body.message.join(', ');
    if (typeof body.message === 'string') return body.message;
  } catch {
    return fallback;
  }
  return fallback;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    let active = true;
    localStorage.removeItem('token');

    const initialize = async () => {
      try {
        const response = await apiFetch('/auth/me', { cache: 'no-store' });
        if (response.status === 401 || response.status === 403) {
          if (active) setUser(null);
          return;
        }
        if (!response.ok) throw new Error(await getErrorMessage(response, 'Could not verify your session.'));
        const currentUser = (await response.json()) as User;
        if (active) setUser(currentUser);
      } catch {
        if (active) setUser(null);
      } finally {
        if (active) setLoading(false);
      }
    };

    void initialize();
    return () => {
      active = false;
    };
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    let response: Response;
    try {
      response = await apiFetch('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error('Unable to reach the authentication service. Check that the API is running and configured.');
      }
      throw error;
    }

    if (!response.ok) {
      throw new Error(await getErrorMessage(response, 'Login failed.'));
    }

    const data = (await response.json()) as { user?: User };
    if (!data.user?.id || !data.user.role) {
      throw new Error('The authentication service returned an invalid response.');
    }

    setUser(data.user);
    return data.user;
  };

  const logout = async () => {
    try {
      const response = await apiFetch('/auth/logout', { method: 'POST' });
      if (!response.ok) {
        throw new Error(await getErrorMessage(response, 'Could not clear the server session.'));
      }
    } finally {
      setUser(null);
      router.replace('/login');
    }
  };

  const value = useMemo<Ctx>(
    () => ({
      user,
      loading,
      login,
      logout,
      hasRole: (...roles) => !!user && roles.includes(user.role),
    }),
    [user, loading],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
