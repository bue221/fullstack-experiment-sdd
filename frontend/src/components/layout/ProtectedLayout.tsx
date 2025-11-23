'use client';

import React, { ReactNode } from 'react';
import { ProtectedRoute } from '@/features/auth';
import { PrivateLayout } from './PrivateLayout';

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

