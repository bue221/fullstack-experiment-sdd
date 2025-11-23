"use client";

import { useState, useEffect, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { useToast } from "@/contexts/ToastContext";
import { getAllPrograms } from "../api/programs.service";
import type { Program, ProgramStatus } from "../types";

export function usePrograms() {
  const { user } = useAuth();
  const { showError } = useToast();
  const [programs, setPrograms] = useState<Program[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPrograms = useCallback(async () => {
    if (!user || user.role !== "ADMIN") {
      setIsLoading(false);
      return;
    }

    try {
      setIsLoading(true);
      setError(null);
      const allPrograms = await getAllPrograms();
      setPrograms(allPrograms);
    } catch (err: any) {
      if (err?.response?.status === 403) {
        setError(
          "No tienes permisos para ver programas. Por favor, contacta al administrador."
        );
        showError("No tienes permisos para acceder a esta sección.");
      } else {
        const errorMessage =
          err instanceof Error
            ? err.message
            : "Error al cargar los programas";
        setError(errorMessage);
        showError(errorMessage);
      }
      console.error("Error fetching programs:", err);
    } finally {
      setIsLoading(false);
    }
  }, [user, showError]);

  useEffect(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  const refresh = useCallback(() => {
    fetchPrograms();
  }, [fetchPrograms]);

  return {
    programs,
    isLoading,
    error,
    refresh,
  };
}