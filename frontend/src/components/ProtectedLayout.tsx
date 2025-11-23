'use client';

import React, { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth';
import { PrivateLayout } from './layout/PrivateLayout';

/**
 * ProtectedLayout component.
 * 
 * Wrapper component that combines ProtectedRoute and PrivateLayout.
 * Provides a consistent structure for all protected pages.
 * 
 * Features:
 * - Authentication protection via ProtectedRoute
 * - Consistent layout via PrivateLayout
 * - Centralized loading and error handling
 * 
 * Usage:
 * <ProtectedLayout>
 *   <YourPageContent />
 * </ProtectedLayout>
 * 
 * @param children - React children components to protect and layout
 */
interface ProtectedLayoutProps {
  children: ReactNode;
}

export function ProtectedLayout({ children }: ProtectedLayoutProps) {
  return (
    <ProtectedRoute>
      <PrivateLayout>
        {children}
      </PrivateLayout>
    </ProtectedRoute>
  );
}

