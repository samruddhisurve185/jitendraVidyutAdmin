'use client';

import { useCallback, useState } from 'react';

/**
 * useNotFound — tracks whether a resource was not found.
 *
 * @returns {{ notFound, triggerNotFound, clearNotFound }}
 *
 * Usage:
 *   const { notFound, triggerNotFound } = useNotFound();
 *   if (fetchError) triggerNotFound(fetchError?.response?.data?.message);
 */
export function useNotFound() {
  const [notFound, setNotFound] = useState(null);

  const triggerNotFound = useCallback(
    (message = 'The resource you are looking for could not be found.') => {
      setNotFound({ message });
    },
    [],
  );

  const clearNotFound = useCallback(() => setNotFound(null), []);

  return { notFound, triggerNotFound, clearNotFound };
}