'use client';
/** Tiny data hooks: no cache, no dedupe, just loading / error / data / refetch and mutations. */
import { useCallback, useEffect, useRef, useState } from 'react';

export interface QueryResult<T> {
  data: T | undefined;
  error: Error | undefined;
  /** True only for the first load (no data yet). */
  isLoading: boolean;
  /** True during any request, including refetches. */
  isFetching: boolean;
  refetch: () => void;
  /** Replace the data locally (optimistic updates). */
  setData: (updater: T | ((prev: T | undefined) => T | undefined)) => void;
}

export function useQuery<T>(key: string, fn: () => Promise<T>): QueryResult<T> {
  const [data, setDataState] = useState<T>();
  const [error, setError] = useState<Error>();
  const [isFetching, setFetching] = useState(true);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const run = useRef(0);

  const load = useCallback(() => {
    const id = ++run.current;
    setFetching(true);
    setError(undefined);
    fnRef.current().then(
      (d) => {
        if (id !== run.current) return;
        setDataState(d);
        setFetching(false);
      },
      (e: Error) => {
        if (id !== run.current) return;
        setError(e);
        setFetching(false);
      },
    );
  }, []);

  useEffect(() => {
    setDataState(undefined);
    load();
    return () => {
      run.current++;
    };
  }, [key, load]);

  const setData = useCallback((u: T | ((prev: T | undefined) => T | undefined)) => {
    run.current++; // drop any in-flight response that would overwrite the optimistic value
    setDataState(u as (prev: T | undefined) => T | undefined);
    setFetching(false);
  }, []);

  return { data, error, isLoading: data === undefined && !error && isFetching, isFetching, refetch: load, setData };
}

export interface MutationOptions<V, R, C> {
  /** Runs before the request. Apply the optimistic change and return what is needed to undo it. */
  onMutate?: (vars: V) => C;
  onSuccess?: (result: R, vars: V, ctx: C) => void;
  /** Roll back using ctx. */
  onError?: (error: Error, vars: V, ctx: C) => void;
}

export function useMutation<V, R, C = undefined>(fn: (vars: V) => Promise<R>, options: MutationOptions<V, R, C> = {}) {
  const [isPending, setPending] = useState(false);
  const [error, setError] = useState<Error>();
  const opts = useRef(options);
  opts.current = options;
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const mutate = useCallback((vars: V, local?: { onSuccess?: (r: R) => void; onError?: (e: Error) => void }) => {
    const ctx = opts.current.onMutate?.(vars) as C;
    if (mounted.current) {
      setPending(true);
      setError(undefined);
    }
    return fnRef.current(vars).then(
      (r) => {
        if (mounted.current) setPending(false);
        opts.current.onSuccess?.(r, vars, ctx);
        local?.onSuccess?.(r);
        return r;
      },
      (e: Error) => {
        if (mounted.current) {
          setPending(false);
          setError(e);
        }
        opts.current.onError?.(e, vars, ctx);
        local?.onError?.(e);
        return undefined;
      },
    );
  }, []);

  return { mutate, isPending, error };
}
