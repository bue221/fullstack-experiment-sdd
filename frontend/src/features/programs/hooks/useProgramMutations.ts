"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/contexts/ToastContext";
import {
  createProgram,
  updateProgram,
  deleteProgram,
  enrollUser,
  unenrollUser,
} from "../api/programs.service";
import type { CreateProgramData, UpdateProgramData } from "../types";

export function useProgramMutations() {
  const router = useRouter();
  const { showSuccess, showError } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [isUnenrolling, setIsUnenrolling] = useState(false);

  const handleCreate = async (
    data: CreateProgramData,
    redirectTo?: string
  ) => {
    try {
      setIsCreating(true);
      const createdProgram = await createProgram(data);
      showSuccess("Programa creado exitosamente");

      if (redirectTo) {
        router.push(redirectTo.replace(":id", createdProgram.id.toString()));
      }

      return createdProgram;
    } catch (err: any) {
      if (err?.response?.status === 403) {
        showError(
          "No tienes permisos para crear programas. Solo puedes crear programas como administrador."
        );
        router.push("/403");
      } else {
        const errorMessage =
          err instanceof Error ? err.message : "Error al crear el programa";
        showError(errorMessage);
      }
      throw err;
    } finally {
      setIsCreating(false);
    }
  };

  const handleUpdate = async (
    id: number,
    data: UpdateProgramData,
    redirectTo?: string
  ) => {
    try {
      setIsUpdating(true);
      await updateProgram(id, data);
      showSuccess("Programa actualizado exitosamente");

      if (redirectTo) {
        router.push(redirectTo.replace(":id", id.toString()));
      }
    } catch (err: any) {
      if (err?.response?.status === 403) {
        showError("No tienes permisos para actualizar este programa.");
      } else {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Error al actualizar el programa";
        showError(errorMessage);
      }
      throw err;
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async (id: number, name: string) => {
    if (!confirm(`¿Estás seguro de que deseas eliminar el programa "${name}"?`)) {
      return;
    }

    try {
      setIsDeleting(true);
      await deleteProgram(id);
      showSuccess("Programa eliminado exitosamente");
    } catch (err: any) {
      if (err?.response?.status === 403) {
        showError(
          "No tienes permisos para eliminar este programa. Solo puedes eliminar los programas que has creado."
        );
      } else {
        const errorMessage =
          err instanceof Error ? err.message : "Error al eliminar el programa";
        showError(errorMessage);
      }
      throw err;
    } finally {
      setIsDeleting(false);
    }
  };

  const handleEnroll = async (programId: number, userId: number) => {
    try {
      setIsEnrolling(true);
      await enrollUser(programId, userId);
      showSuccess("Usuario matriculado exitosamente al programa");
    } catch (err: any) {
      if (err?.response?.status === 403) {
        showError("No tienes permisos para asignar usuarios a este programa.");
      } else if (err?.response?.status === 409) {
        showError("El usuario ya está matriculado en este programa.");
      } else {
        showError(
          "Error al matricular el usuario al programa. Por favor, intenta nuevamente."
        );
      }
      throw err;
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleUnenroll = async (programId: number, userId: number) => {
    try {
      setIsUnenrolling(true);
      await unenrollUser(programId, userId);
      showSuccess("Estudiante desvinculado exitosamente del programa");
    } catch (err: any) {
      if (err?.response?.status === 403) {
        showError(
          "No tienes permisos para desvincular usuarios de este programa."
        );
      } else {
        showError(
          "Error al desvincular el estudiante. Por favor, intenta nuevamente."
        );
      }
      throw err;
    } finally {
      setIsUnenrolling(false);
    }
  };

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleEnroll,
    handleUnenroll,
    isCreating,
    isUpdating,
    isDeleting,
    isEnrolling,
    isUnenrolling,
  };
}