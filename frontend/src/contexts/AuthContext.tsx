'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { getCurrentUser, login as authLogin } from '@/features/auth/api/auth.service';
import { User, UserWithProgram } from '@/types';

interface AuthContextType {
  user: UserWithProgram | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  error: string | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<UserWithProgram | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const isAuthenticated = !!user;

  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('access_token');

        if (token) {
          try {
            const userData = await getCurrentUser();
            const userWithoutPassword: UserWithProgram = {
              id: userData.id,
              email: userData.email,
              fullName: userData.fullName,
              role: userData.role,
              enrollments: userData.enrollments || [],
              programs: userData.enrollments?.map((e: any) => e.program).filter(Boolean) || [],
            };
            setUser(userWithoutPassword);
            localStorage.setItem('user', JSON.stringify(userWithoutPassword));
          } catch (error) {
            console.error('Error validating token:', error);
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const login = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      const response = await authLogin(email, password);

      localStorage.setItem('access_token', response.access_token);

      try {
        const userData = await getCurrentUser();
        const userWithoutPassword: UserWithProgram = {
          id: userData.id,
          email: userData.email,
          fullName: userData.fullName,
          role: userData.role,
          enrollments: userData.enrollments || [],
          programs: userData.enrollments?.map((e: any) => e.program).filter(Boolean) || [],
        };

        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        setUser(userWithoutPassword);
      } catch (fetchError) {
        console.error('Error fetching user profile:', fetchError);
        try {
          const payload = JSON.parse(atob(response.access_token.split('.')[1]));
          const userData: UserWithProgram = {
            id: payload.sub,
            email: payload.email,
            fullName: '',
            role: payload.role,
            enrollments: [],
            programs: [],
          };
          localStorage.setItem('user', JSON.stringify(userData));
          setUser(userData);
        } catch (decodeError) {
          console.error('Error decoding token:', decodeError);
          throw new Error('Invalid token received');
        }
      }
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : 'Login failed. Please check your credentials.';
      setError(errorMessage);
      throw new Error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = (): void => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    setUser(null);
    setError(null);
  };

  const value: AuthContextType = {
    user,
    isLoading,
    isAuthenticated,
    login,
    logout,
    error,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
