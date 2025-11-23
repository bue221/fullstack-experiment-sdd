'use client';

import { ProtectedLayout } from '@/components';
import { ProgramForm } from '@/features/programs';

/**
 * Create Program Page Component.
 * 
 * App Router page that imports ProgramForm from programs feature.
 * This page acts as a "shell" that only handles routing and composition.
 */
export default function CreateProgramPage() {
  return (
    <ProtectedLayout>
      <ProgramForm />
    </ProtectedLayout>
  );
}

