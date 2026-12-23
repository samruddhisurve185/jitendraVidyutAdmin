'use client';

import Link from 'next/link';
import { ChevronFirst } from 'lucide-react';
import { toAbsoluteUrl } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { useBranding } from '@/providers/branding-provider';
import { useSettings } from '@/providers/settings-provider';
import { Button } from '@/components/ui/button';

export function SidebarHeader() {
  // const { settings, storeOption } = useSettings();

  const { settings, storeOption } = useSettings();
  const { branding } = useBranding();

  const handleToggleClick = () => {
    storeOption(
      'layouts.demo1.sidebarCollapse',
      !settings.layouts.demo1.sidebarCollapse,
    );
  };

  return (
    <div className="sidebar-header hidden brand-bg brand-border lg:flex items-center relative justify-between px-3 lg:px-6 shrink-0 border-b h-12">
      <Link href="/">
        {/* <div className="dark:hidden">
          <div className="flex items-center gap-3">
            <img
              src={'/media/Logo/kingLogo.jpeg'}
              className="default-logo h-[55px] max-w-none"
              alt="Default Logo"
            />
          </div>
          <img
              src={'/media/Logo/kingLogo.jpeg'}
            className="small-logo h-[22px] max-w-none"
            alt="Mini Logo"
          />
        </div> */}
        {/* <div className="dark:hidden">
          <div className="flex items-center gap-3">
            <span className="default-logo h-[30px] max-w-none text-xl font-bold text-white">
              MASTER
            </span>
          </div>
          <span className="small-logo h-[22px] max-w-none text-sm font-semibold text-white">
            MASTER
          </span>
        </div> */}
        {branding.sidebarLogo ? (
          <img
            src={branding.sidebarLogo}
            className="default-logo h-[40px] max-w-[180px] object-contain"
            alt="Logo"
          />
        ) : (
          <span className="default-logo h-[30px] max-w-none text-xl font-bold brand-text">
            MASTER
          </span>
        )}
        {branding.smallSidebarLogo ? (
          <img
            src={branding.smallSidebarLogo}
            className="small-logo h-[22px] max-w-none object-contain"
            alt="Mini Logo"
          />
        ) : (
          <span className="small-logo h-[22px] max-w-none text-sm font-semibold brand-text">
            MASTER
          </span>
        )}
        <div className="hidden dark:block">
          <img
            src={'/media/icon.jpg'}
            className="default-logo h-[22px] max-w-none"
            alt="Default Dark Logo"
          />

          <img
            src={'/media/brand-logos/sidebar-small-logo.png'}
            className="small-logo h-[22px] max-w-none"
            alt="Mini Logo"
          />
        </div>
      </Link>
      <Button
        onClick={handleToggleClick}
        size="sm"
        mode="icon"
        variant="outline"
        className={cn(
          'size-7 absolute start-full top-2/4 rtl:translate-x-2/4 -translate-x-2/4 -translate-y-2/4',
          settings.layouts.demo1.sidebarCollapse
            ? 'ltr:rotate-180'
            : 'rtl:rotate-180',
        )}
      >
        <ChevronFirst className="size-4!" />
      </Button>
    </div>
  );
}
