'use client';

import { useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { buildMenuForRequests } from '@/config/menu.config';
import { cn } from '@/lib/utils';
import { useFilteredMenu } from '@/hooks/use-filtered-menu';
import { useAuth } from '@/providers/auth-provider';
import {
  AccordionMenu,
  AccordionMenuGroup,
  AccordionMenuItem,
  AccordionMenuLabel,
  AccordionMenuSub,
  AccordionMenuSubContent,
  AccordionMenuSubTrigger,
} from '@/components/ui/accordion-menu';
import { Badge } from '@/components/ui/badge';

export function SidebarMenu() {
  const { loading } = useAuth();

  const menuWithBadges = buildMenuForRequests({
    // isBannerFetched,
  });

  const filteredMenu = useFilteredMenu(menuWithBadges);

  const pathname = usePathname();

  const matchPath = useCallback(
    (path) =>
      path === pathname || (path.length > 1 && pathname.startsWith(path)),
    [pathname],
  );

  // const classNames = {
  //   root: 'lg:ps-1 space-y-3',
  //   group: 'gap-px',
  //   label: 'uppercase text-xs font-medium text-muted-foreground/70 pt-2.25 pb-px',
  //   separator: '',
  //   item: 'h-8 hover:bg-transparent text-accent-foreground hover:text-primary data-[selected=true]:text-primary data-[selected=true]:bg-muted data-[selected=true]:font-medium',
  //   sub: '',
  //   subTrigger:
  //     'h-8 hover:bg-transparent text-accent-foreground hover:text-primary data-[selected=true]:text-primary data-[selected=true]:bg-muted data-[selected=true]:font-medium',
  //   subContent: 'py-0',
  //   indicator: '',
  // };

  const classNames = {
    root: 'lg:ps-1 space-y-3',
    group: 'gap-px',
    label:
      'uppercase text-xs font-medium text-muted-foreground/90 pt-2.25 pb-px',
    separator: '',
    item: 'h-8 text-white hover:bg-gray-800 hover:text-gray-300 data-[selected=true]:text-gray-300 data-[selected=true]:bg-gray-800 data-[selected=true]:font-medium',
    sub: '',
    subTrigger:
      'h-8 text-white hover:bg-gray-800 hover:text-gray-300 data-[selected=true]:text-gray-300 data-[selected=true]:bg-gray-800 data-[selected=true]:font-medium',
    subContent: 'py-0',
    indicator: '',
  };

  const buildMenu = (items) =>
    items.map((item, index) => {
      if (item.heading) return buildMenuHeading(item, index);
      if (item.disabled) return buildMenuItemRootDisabled(item, index);
      return buildMenuItemRoot(item, index);
    });

  const buildMenuHeading = (item, index) => (
    <AccordionMenuLabel key={index}>{item.heading}</AccordionMenuLabel>
  );

  const buildMenuItemRoot = (item, index) => {
    if (item.children) {
      return (
        <AccordionMenuSub key={index} value={item.path || `root-${index}`}>
          <AccordionMenuSubTrigger className="text-sm font-medium">
            {item.icon && <item.icon data-slot="accordion-menu-icon" />}
            <span data-slot="accordion-menu-title">{item.title}</span>
          </AccordionMenuSubTrigger>
          <AccordionMenuSubContent
            type="single"
            collapsible
            parentValue={item.path || `root-${index}`}
            className="ps-6"
          >
            <AccordionMenuGroup>
              {buildMenuItemChildren(item.children, 1)}
            </AccordionMenuGroup>
          </AccordionMenuSubContent>
        </AccordionMenuSub>
      );
    }

    const hasBadge = typeof item.badgeValue === 'number';

    return (
      <AccordionMenuItem
        key={index}
        value={item.path || ''}
        className="text-sm font-medium"
      >
        <Link
          href={item.path || '#'}
          className="flex items-center justify-start grow gap-2"
        >
          {item.icon && <item.icon data-slot="accordion-menu-icon" />}
          <span data-slot="accordion-menu-title">{item.title}</span>
          {hasBadge && (
            <Badge
              variant="primary"
              appearance="light"
              size="sm"
              shape="circle"
              className="ms-auto font-semibold"
            >
              {item.badgeValue}
            </Badge>
          )}
        </Link>
      </AccordionMenuItem>
    );
  };

  const buildMenuItemRootDisabled = (item, index) => (
    <AccordionMenuItem
      key={index}
      value={`disabled-${index}`}
      className="text-sm font-medium"
    >
      {item.icon && <item.icon data-slot="accordion-menu-icon" />}
      <span data-slot="accordion-menu-title">{item.title}</span>
      {item.disabled && (
        <Badge variant="secondary" size="sm" className="ms-auto me-[-10px]">
          Soon
        </Badge>
      )}
    </AccordionMenuItem>
  );

  const buildMenuItemChildren = (items, level = 0) =>
    items.map((item, index) =>
      item.disabled
        ? buildMenuItemChildDisabled(item, index, level)
        : buildMenuItemChild(item, index, level),
    );

  const buildMenuItemChild = (item, index, level = 0) => {
    if (item.children) {
      return (
        <AccordionMenuSub
          key={index}
          value={item.path || `child-${level}-${index}`}
        >
          <AccordionMenuSubTrigger className="text-sm">
            {item.collapse ? (
              <span className="text-muted-foreground">
                <span className="hidden [[data-state=open]>span>&]:inline">
                  {item.collapseTitle}
                </span>
                <span className="inline [[data-state=open]>span>&]:hidden">
                  {item.expandTitle}
                </span>
              </span>
            ) : (
              item.title
            )}
          </AccordionMenuSubTrigger>
          <AccordionMenuSubContent
            type="single"
            collapsible
            parentValue={item.path || `child-${level}-${index}`}
            className={cn('ps-4', !item.collapse && 'relative')}
          >
            <AccordionMenuGroup>
              {buildMenuItemChildren(
                item.children,
                item.collapse ? level : level + 1,
              )}
            </AccordionMenuGroup>
          </AccordionMenuSubContent>
        </AccordionMenuSub>
      );
    }

    const hasBadge = typeof item.badgeValue === 'number';

    return (
      <AccordionMenuItem key={index} value={item.path || ''}>
        <Link
          href={item.path || '#'}
          className="flex items-center justify-start gap-2"
        >
          <span>{item.title}</span>
          {hasBadge && (
            <Badge
              variant="primary"
              appearance="light"
              size="sm"
              shape="circle"
              className="ms-auto font-semibold"
            >
              {item.badgeValue}
            </Badge>
          )}
        </Link>
      </AccordionMenuItem>
    );
  };

  const buildMenuItemChildDisabled = (item, index, level = 0) => (
    <AccordionMenuItem key={index} value={`disabled-child-${level}-${index}`}>
      <span data-slot="accordion-menu-title">{item.title}</span>
      {item.disabled && (
        <Badge variant="secondary" size="sm" className="ms-auto me-[-10px]">
          Soon
        </Badge>
      )}
    </AccordionMenuItem>
  );

  const menuToRender = loading ? menuWithBadges : filteredMenu;

  return (
    <div className="kt-scrollable-y-hover flex grow shrink-0 py-5 px-5 lg:max-h-[calc(100vh-5.5rem)] bg-[#0d0d0d]">
      <AccordionMenu
        selectedValue={pathname}
        matchPath={matchPath}
        type="single"
        collapsible
        classNames={classNames}
      >
        {buildMenu(menuToRender)}
      </AccordionMenu>
    </div>
  );
}
