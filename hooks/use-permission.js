'use client';

import { useCallback, useMemo } from 'react';
import { useAuth } from '@/providers/auth-provider';

export const usePermission = () => {
  const { user } = useAuth();

  const permissions = useMemo(() => user?.permissions ?? [], [user?.permissions]);

  const hasPermission = useCallback(
    (permission) => permissions.includes(permission),
    [permissions],
  );

  const can = useCallback(
    (action, resource) => permissions.includes(`${action}-${resource}`),
    [permissions],
  );

  const hasAll = useCallback(
    (...perms) => perms.every((p) => permissions.includes(p)),
    [permissions],
  );

  const hasAny = useCallback(
    (...perms) => perms.some((p) => permissions.includes(p)),
    [permissions],
  );

  return { hasPermission, can, hasAll, hasAny, permissions };
};