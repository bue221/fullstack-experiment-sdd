'use client';

import { LoginForm } from '@/features/auth';

/**
 * Login Page Component.
 * 
 * App Router page that imports LoginForm from auth feature.
 * This page acts as a "shell" that only handles routing and composition.
 */
export default function LoginPage() {
  return <LoginForm />;
}

