'use client';

import { useState } from 'react';
import Image from 'next/image';
import { useTheme } from 'next-themes';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/providers/auth-provider';

export function UserDropdownMenu({ trigger }) {
  const [imageError, setImageError] = useState(false);
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  if (!user) return null;

  const initials =
    `${user?.firstName?.[0] ?? ''}${user?.lastName?.[0] ?? ''}`.toUpperCase();

  const imageSrc =
    !imageError && user?.profileImage
      ? // Ensure leading slash and avoid undefined
        `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${user.profileImage}`.startsWith('/')
        ? `${process.env.NEXT_PUBLIC_BASE_PATH || ''}${user.profileImage}`
        : `/${user.profileImage}`
      : '';

  const userLogout = async () => {
    await logout();
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
      <DropdownMenuContent className="w-64" side="bottom" align="end">
        <div className="flex items-center justify-between p-2">
          <div className="flex items-center gap-2 w-full">
            {imageSrc ? (
              <Image
                src={imageSrc}
                alt={`${user?.firstName ?? ''} ${user?.lastName ?? ''}`}
                width={36}
                height={36}
                className="rounded-full border border-border object-cover h-9 w-9"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="w-9 h-9 rounded-full border border-border p-1 flex items-center justify-center bg-primary text-white">
                {initials || 'KZ'}
              </div>
            )}
            <div className="flex flex-col flex-1">
              <span className="text-xs text-mono font-semibold">
                {`${user?.firstName ?? ''} ${user?.lastName ?? ''}`}
              </span>
              <span className="text-xs text-muted-foreground">{user?.phone}</span>
            </div>
          </div>
        </div>

        <DropdownMenuSeparator />

        <div className="p-2 mt-1">
          <Button
            variant="outline"
            size="sm"
            className="w-full"
            onClick={userLogout}
          >
            Sign Out
          </Button>
        </div>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
