'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/ProtectedRoute';
import { useAuth } from '@/contexts/AuthContext';
import { programsApi, getErrorMessage } from '@/lib/api';

/**
 * Home Page Component (Protected Route).
 * Displays user information and programs list.
 * Requires authentication to access.
 */
function HomeContent() {
  const { user, logout } = useAuth();
  const [programs, setPrograms] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch programs on mount
    const fetchPrograms = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const data = await programsApi.getAll();
        setPrograms(data);
      } catch (err) {
        const errorMessage = getErrorMessage(err);
        setError(errorMessage);
      } finally {
        setIsLoading(false);
      }
    };

    fetchPrograms();
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-black">
      {/* Header */}
      <header className="border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <h1 className="text-xl font-semibold text-black dark:text-zinc-50">
            Program Management System
          </h1>
          <div className="flex items-center gap-4">
            {user && (
              <div className="text-sm text-zinc-600 dark:text-zinc-400">
                <span className="font-medium">{user.email}</span>
                <span className="mx-2">•</span>
                <span className="capitalize">{user.role.toLowerCase()}</span>
              </div>
            )}
            <button
              onClick={logout}
              className="rounded-lg bg-zinc-100 px-4 py-2 text-sm font-medium text-zinc-900 transition-colors hover:bg-zinc-200 dark:bg-zinc-800 dark:text-zinc-50 dark:hover:bg-zinc-700"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-semibold text-black dark:text-zinc-50">
            Welcome, {user?.email || 'User'}
          </h2>
          <p className="mt-1 text-zinc-600 dark:text-zinc-400">
            You are successfully authenticated. Here are your programs:
          </p>
        </div>

        {/* Programs List */}
        <div className="rounded-lg bg-white shadow dark:bg-zinc-900">
          <div className="border-b border-zinc-200 px-6 py-4 dark:border-zinc-800">
            <h3 className="text-lg font-semibold text-black dark:text-zinc-50">
              Programs
            </h3>
          </div>
          <div className="p-6">
            {isLoading ? (
              <div className="text-center text-zinc-600 dark:text-zinc-400">
                Loading programs...
              </div>
            ) : error ? (
              <div className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-900/20 dark:text-red-400">
                Error loading programs: {error}
              </div>
            ) : programs.length === 0 ? (
              <div className="text-center text-zinc-600 dark:text-zinc-400">
                No programs found.
              </div>
            ) : (
              <div className="space-y-4">
                {programs.map((program) => (
                  <div
                    key={program.id}
                    className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800"
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="font-semibold text-black dark:text-zinc-50">
                          {program.name}
                        </h4>
                        {program.description && (
                          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
                            {program.description}
                          </p>
                        )}
                        <div className="mt-2 flex items-center gap-4 text-xs text-zinc-500 dark:text-zinc-500">
                          <span>
                            Start Date:{' '}
                            {new Date(program.startDate).toLocaleDateString()}
                          </span>
                          <span className="capitalize">
                            Status: {program.status.toLowerCase()}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

/**
 * Home Page with Route Protection.
 * Wraps HomeContent with ProtectedRoute to require authentication.
 */
export default function Home() {
  return (
    <ProtectedRoute>
      <HomeContent />
    </ProtectedRoute>
  );
}
