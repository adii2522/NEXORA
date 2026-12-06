"use client";

import { useCallback, useState } from "react";
import type { AsyncStatus } from "@/types/experience";

export interface AsyncState<T> {
  status: AsyncStatus;
  data: T | null;
  error: string | null;
}

export function useAsyncState<T>(initialData: T | null = null) {
  const [state, setState] = useState<AsyncState<T>>({
    status: initialData ? "success" : "idle",
    data: initialData,
    error: null,
  });

  const setLoading = useCallback(() => {
    setState((prev) => ({ ...prev, status: "loading", error: null }));
  }, []);

  const setSuccess = useCallback((data: T) => {
    setState({ status: "success", data, error: null });
  }, []);

  const setError = useCallback((error: string) => {
    setState((prev) => ({ ...prev, status: "error", error }));
  }, []);

  const reset = useCallback(() => {
    setState({ status: "idle", data: null, error: null });
  }, []);

  return {
    ...state,
    isLoading: state.status === "loading",
    isError: state.status === "error",
    isSuccess: state.status === "success",
    setLoading,
    setSuccess,
    setError,
    reset,
  };
}
