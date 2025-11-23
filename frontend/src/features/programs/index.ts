/**
 * Programs Feature - Public API.
 * 
 * This file exports only the public components, hooks, and utilities
 * that other parts of the application should use.
 * Internal implementation details are not exported.
 */

export { ProgramList } from './components/ProgramList';
export { ProgramForm } from './components/ProgramForm';
export { usePrograms } from './hooks/usePrograms';
export { useProgramMutations } from './hooks/useProgramMutations';
export type { Program, ProgramStatus, CreateProgramData, UpdateProgramData } from './types';

