// 'use client';

// import { usePathname } from 'next/navigation';
// import { cn } from '@/lib/utils';
// import { useSettings } from '@/providers/settings-provider';
// import { SidebarHeader } from './sidebar-header';
// import { SidebarMenu } from './sidebar-menu';

// export function Sidebar() {
//   const { settings } = useSettings();
//   const pathname = usePathname();

//   return (
//     <div
//       className={cn(
//         'sidebar bg-background lg:border-e lg:border-border lg:fixed lg:top-0 lg:bottom-0 lg:z-20 lg:flex flex-col items-stretch shrink-0',
//         (settings.layouts.demo1.sidebarTheme === 'dark' ||
//           pathname.includes('dark-sidebar')) &&
//           'dark',
//       )}
//     >
//       <SidebarHeader />
//       <div className="overflow-hidden">
//         <div className="w-(--sidebar-default-width) bg-[#0d0d0d]">
//           <SidebarMenu />
//         </div>
//       </div>
//     </div>
//   );
// }

'use client';

import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { useSettings } from '@/providers/settings-provider';
import { SidebarHeader } from './sidebar-header';
import { SidebarMenu } from './sidebar-menu';

export function Sidebar() {
  const { settings } = useSettings();
  const pathname = usePathname();

  return (
    <div
      className={cn(
        'sidebar brand-bg brand-border lg:border-e lg:fixed lg:top-0 lg:bottom-0 lg:z-[45] lg:flex flex-col items-stretch shrink-0',
        (settings.layouts.demo1.sidebarTheme === 'dark' ||
          pathname.includes('dark-sidebar')) &&
          'dark',
      )}
    >
      <SidebarHeader />
      <div className="overflow-hidden">
        <div className="w-(--sidebar-default-width) brand-bg">
          {' '}
          <SidebarMenu />
        </div>
      </div>
    </div>
  );
}
