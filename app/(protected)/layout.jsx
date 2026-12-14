'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/providers/auth-provider';
import { ScreenLoader } from '@/components/common/screen-loader';
import { Demo1Layout } from '../components/layouts/demo1/layout';

export default function ProtectedLayout({ children }) {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [isInitializing, setIsInitializing] = useState(true);

  // useEffect(() => {
  //   // Wait for auth provider to finish loading
  //   if (!loading) {
  //     if (!user) {
  //       // No authenticated user, redirect to signin
  //       router.push('/signin');
  //     }
  //     setIsInitializing(false);
  //   }
  // }, [user, loading, router]);

  // // Show loader while auth is loading or initializing
  // if (loading || isInitializing) {
  //   return <ScreenLoader />;
  // }

  // Only render layout if user is authenticated
  // return user ? <Demo1Layout>{children}</Demo1Layout> : null;

  useEffect(() => {
    if (!loading) {
      if (!user) {
        // No authenticated user, redirect to signin
        router.push('/signin');
      }
      setIsInitializing(false);
    }
  }, [user, loading]);

  if (loading || isInitializing) {
    return <ScreenLoader />;
  }

  return user ? <Demo1Layout>{children}</Demo1Layout> : null;
}
