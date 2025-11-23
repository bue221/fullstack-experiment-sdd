'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import { ProtectedLayout, Loading, Error } from '@/components';
import { ProgramForm } from '@/features/programs';
import { getProgramById } from '@/features/programs/api/programs.service';
import { useAuth } from '@/contexts/AuthContext';
import type { Program } from '@/features/programs/types';

/**
 * Edit Program Page Component.
 * 
 * App Router page that imports ProgramForm from programs feature.
 * This page acts as a "shell" that only handles routing and composition.
 */
export default function EditProgramPage() {
  const params = useParams();
  const programId = parseInt(params.id as string, 10);
  const { user } = useAuth();
  const [program, setProgram] = useState<Program | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [forbidden, setForbidden] = useState(false);

  /**
   * Fetch program data and validate ownership.
   */
  useEffect(() => {
    const fetchProgram = async () => {
      try {
        setIsLoading(true);
        setForbidden(false);

        const programData = await getProgramById(programId);
        setProgram(programData);

        // Validate ownership: If another admin tries to access via direct URL, show 403
        if (user?.role === 'ADMIN' && programData.ownerId !== user.id) {
          setForbidden(true);
          return;
        }
      } catch (err: unknown) {
        console.error('Error fetching program:', err);
        const error = err as { response?: { status?: number }; message?: string };
        // Check if it's a 403 Forbidden error from backend
        if (error?.response?.status === 403 || (err instanceof Error && (err as Error).message.includes('403'))) {
          setForbidden(true);
        }
      } finally {
        setIsLoading(false);
      }
    };

    if (user && programId) {
      fetchProgram();
    }
  }, [user, programId]);

  // Check if user is ADMIN
  if (user?.role !== 'ADMIN') {
    return (
      <ProtectedLayout>
        <Error
          message="No tienes permisos para editar programas. Solo los administradores pueden realizar esta acción."
          title="Acceso Denegado"
          showHomeButton
          homePath="/programs"
          severity="warning"
        />
      </ProtectedLayout>
    );
  }

  // Redirect to 403 page if ownership validation fails
  if (forbidden) {
    return (
      <ProtectedLayout>
        <Loading message="Redirigiendo..." />
      </ProtectedLayout>
    );
  }

  // Loading state
  if (isLoading) {
    return (
      <ProtectedLayout>
        <Loading message="Cargando programa..." />
      </ProtectedLayout>
    );
  }

  if (!program) {
    return (
      <ProtectedLayout>
        <Error
          message="El programa solicitado no fue encontrado."
          title="Programa no encontrado"
          showHomeButton
          homePath="/programs"
        />
      </ProtectedLayout>
    );
  }

  return (
    <ProtectedLayout>
      <ProgramForm
        programId={programId}
        initialData={{
          name: program.name,
          description: program.description,
          startDate: program.startDate,
          status: program.status,
        }}
      />
    </ProtectedLayout>
  );
}
