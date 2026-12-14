'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { usePermission } from '@/hooks/use-permission';

export const PermissionGuard = ({
  permission,
  children,
  redirectTo = '/',
  fallback = null,
}) => {
  const { loading } = useAuth();
  const { hasPermission } = usePermission();
  const router = useRouter();

  const allowed = hasPermission(permission);

  useEffect(() => {
    if (!loading && !allowed) {
      router.replace(redirectTo);
    }
  }, [loading, allowed, redirectTo, router]);

  if (loading) return fallback;

  if (!allowed) return null;

  return children;
};