'use client';

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { authApi } from '@/lib/api';

/**
 * User interface definition.
 */
export interface User {
  id: number;
  email: string;
  fullName: string;
  role: 'ADMIN' | 'STUDENT';
  programId?: number | null;
  program?: {
    id: number;
    name: string;
  } | null;
}

/**
 * Authentication context interface.
 */
interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => void;
  error: string | null;
}

/**
 * Create authentication context.
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * AuthProvider component.
 * Manages authentication state and provides auth methods to children.
 * 
 * Features:
 * - Persistent session using localStorage
 * - Automatic token validation on mount
 * - Login/logout functionality
 * - Error handling
 * 
 * @param children - React children components
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  /**
   * Check if user is authenticated.
   * Validates token exists in localStorage.
   */
  const isAuthenticated = !!user;

  /**
   * Initialize authentication state from localStorage.
   * Called on component mount to restore session.
   * Validates token by fetching user profile.
   */
  useEffect(() => {
    const initializeAuth = async () => {
      try {
        setIsLoading(true);
        const token = localStorage.getItem('access_token');

        if (token) {
          try {
            // Validate token by fetching user profile
            const userData = await authApi.getCurrentUser();
            const userWithoutPassword: User = {
              id: userData.id,
              email: userData.email,
              fullName: userData.fullName,
              role: userData.role,
              programId: userData.programId,
              program: userData.program,
            };
            setUser(userWithoutPassword);
            // Update localStorage with fresh user data
            localStorage.setItem('user', JSON.stringify(userWithoutPassword));
          } catch (error) {
            // Token is invalid, clear auth data
            console.error('Error validating token:', error);
            localStorage.removeItem('access_token');
            localStorage.removeItem('user');
          }
        }
      } catch (error) {
        console.error('Error initializing auth:', error);
        // Clear invalid data
        localStorage.removeItem('access_token');
        localStorage.removeItem('user');
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []);

  /**
   * Login user with email and password.
   * 
   * @param email - User email
   * @param password - User password
   * @throws Error if login fails
   */
  const login = async (email: string, password: string): Promise<void> => {
    try {
      setError(null);
      setIsLoading(true);

      // Call login API
      const response = await authApi.login(email, password);

      // Store token in localStorage
      localStorage.setItem('access_token', response.access_token);

      // Fetch user profile using the token
      try {
        const userData = await authApi.getCurrentUser();
        const userWithoutPassword: User = {
          id: userData.id,
          email: userData.email,
          fullName: userData.fullName,
          role: userData.role,
          programId: userData.programId,
          program: userData.program,
        };

        // Store user in localStorage
        localStorage.setItem('user', JSON.stringify(userWithoutPassword));
        setUser(userWithoutPassword);
      } catch (fetchError) {
        console.error('Error fetching user profile:', fetchError);
        // Fallback to JWT payload if /auth/me fails
        try {
          const payload = JSON.parse(atob(response.access_token.split('.')[1]));
          const userData: User = {
            id: payload.sub,
            email: payload.email,
            fullName: '', // Not in JWT payload
            role: payload.role,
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

  /**
   * Logout user.
   * Clears authentication state and localStorage.
   */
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

/**
 * Custom hook to access authentication context.
 * 
 * @returns AuthContextType
 * @throws Error if used outside AuthProvider
 */
export function useAuth(): AuthContextType {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}

