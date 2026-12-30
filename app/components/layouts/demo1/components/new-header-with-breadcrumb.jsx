'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, SquareChevronRight } from 'lucide-react';
import { toAbsoluteUrl } from '@/lib/helpers';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { useScrollPosition } from '@/hooks/use-scroll-position';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Sheet,
  SheetBody,
  SheetContent,
  SheetHeader,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Container } from '@/components/common/container';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import { MegaMenuMobile } from './mega-menu-mobile';
import { SidebarMenu } from './sidebar-menu';

// Helper function to format path segments for display
const formatBreadcrumbText = (segment) => {
  // Replace hyphens with spaces and capitalize each word
  return segment
    .split('-')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
};

const NewBreadcrumbHeader = ({ title, children }) => {
  const [isSidebarSheetOpen, setIsSidebarSheetOpen] = useState(false);
  const [isMegaMenuSheetOpen, setIsMegaMenuSheetOpen] = useState(false);

  const pathname = usePathname(); // Get the current URL pathname
  const mobileMode = useIsMobile();

  const scrollPosition = useScrollPosition();
  const headerSticky = scrollPosition > 0;

  // Close sheet when route changes
  useEffect(() => {
    setIsSidebarSheetOpen(false);
    setIsMegaMenuSheetOpen(false);
  }, [pathname]);

  // Generate breadcrumb items dynamically
  const breadcrumbItems = useMemo(() => {
    const pathSegments = pathname.split('/').filter((segment) => segment); // Split by '/' and remove empty strings

    const items = [
      // Always start with Home
      <BreadcrumbItem key="home">
        <BreadcrumbLink asChild>
          <Link href="/">Home</Link>
        </BreadcrumbLink>
      </BreadcrumbItem>,
    ];

    let currentPath = '';
    pathSegments.forEach((segment, index) => {
      currentPath += `/${segment}`; // Build the cumulative path for each segment
      const isLast = index === pathSegments.length - 1;

      items.push(<BreadcrumbSeparator key={`separator-${segment}`} />);

      if (isLast) {
        // Last segment is the current page
        items.push(
          <BreadcrumbItem key={segment}>
            <BreadcrumbPage>{formatBreadcrumbText(segment)}</BreadcrumbPage>
          </BreadcrumbItem>,
        );
      } else {
        // Other segments are links
        items.push(
          <BreadcrumbItem key={segment}>
            <BreadcrumbLink asChild>
              <Link href={currentPath}>{formatBreadcrumbText(segment)}</Link>
            </BreadcrumbLink>
          </BreadcrumbItem>,
        );
      }
    });

    return items;
  }, [pathname]); // Re-calculate when pathname changes

  return (
    <header
      className={cn(
        'header fixed top-0 z-10 start-0 flex items-stretch shrink-0 border-b border-transparent bg-background end-0 pe-[var(--removed-body-scroll-bar-size,0px)]',
        headerSticky && 'border-b border-border',
      )}
    >
      <Container className="flex justify-between items-stretch lg:gap-4">
        <div className="flex lg:hidden items-center gap-2.5">
          <Link href="/" className="shrink-0">
            {/* <img
              src={'/media/brand-logos/sidebar-small-logo.png'}
              className="h-[25px] w-full"
              alt="mini-logo"
            /> */}
          </Link>
          <div className="flex items-center">
            {mobileMode && (
              <Sheet
                open={isSidebarSheetOpen}
                onOpenChange={setIsSidebarSheetOpen}
              >
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" mode="icon">
                    <Menu className="text-muted-foreground/70" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  className="p-0 gap-0 w-[275px]"
                  side="left"
                  close={false}
                >
                  <SheetHeader className="p-0 space-y-0" />
                  <SheetBody className="p-0 overflow-y-auto">
                    <SidebarMenu />
                  </SheetBody>
                </SheetContent>
              </Sheet>
            )}
            {mobileMode && (
              <Sheet
                open={isMegaMenuSheetOpen}
                onOpenChange={setIsMegaMenuSheetOpen}
              >
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" mode="icon">
                    <SquareChevronRight className="text-muted-foreground/70" />
                  </Button>
                </SheetTrigger>
                <SheetContent
                  className="p-0 gap-0 w-[275px]"
                  side="left"
                  close={false}
                >
                  <SheetHeader className="p-0 space-y-0" />
                  <SheetBody className="p-0 overflow-y-auto">
                    <MegaMenuMobile />
                  </SheetBody>
                </SheetContent>
              </Sheet>
            )}
          </div>
        </div>
        <Toolbar>
          <ToolbarHeading>
            {/* The main title of the page, passed as a prop */}
            <ToolbarTitle>{title}</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>{breadcrumbItems}</BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          {/* Allows parent components to inject actions (buttons, etc.) */}
          <ToolbarActions>{children}</ToolbarActions>
        </Toolbar>
      </Container>
    </header>
  );
};

export default NewBreadcrumbHeader;
