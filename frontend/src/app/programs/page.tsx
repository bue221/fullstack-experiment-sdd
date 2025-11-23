'use client';

import { ProtectedLayout } from '@/components';
import { ProgramList } from '@/features/programs';

/**
 * Programs Page Component.
 * 
 * App Router page that imports ProgramList from programs feature.
 * This page acts as a "shell" that only handles routing and composition.
 */
export default function ProgramsPage() {
  return (
    <ProtectedLayout>
      <ProgramList />
    </ProtectedLayout>
  );
}

