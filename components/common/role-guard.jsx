'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';

// Only lets users whose role slug is in `roles` see the page (e.g. ['hyplap']).
export const RoleGuard = ({ roles = [], children, redirectTo = '/' }) => {
  const { user, loading } = useAuth();
  const router = useRouter();

  const slug = (user?.roleId?.slug || '').toLowerCase();
  const allowed = roles.some((r) => r.toLowerCase() === slug);

  useEffect(() => {
    if (!loading && !allowed) router.replace(redirectTo);
  }, [loading, allowed, redirectTo, router]);

  if (loading || !allowed) return null;
  return children;
};
