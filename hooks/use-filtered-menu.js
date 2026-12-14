import { useMemo } from 'react';
import { useAuth } from '@/providers/auth-provider';

function filterItems(items, permissions, userRoleSlug) {
  const filtered = [];

  for (const item of items) {
    if (item.heading || item.separator) {
      filtered.push(item);
      continue;
    }

    if (item.rolesAllowed) {
      if (
        !userRoleSlug ||
        !item.rolesAllowed.some(
          (r) => r.toLowerCase() === userRoleSlug.toLowerCase(),
        )
      ) {
        continue;
      }
    }

    if (item.children) {
      const visibleChildren = filterItems(item.children, permissions, userRoleSlug);
      if (visibleChildren.length === 0) continue; // hide parent too
      filtered.push({ ...item, children: visibleChildren });
      continue;
    }

    if (item.permission && !permissions.includes(item.permission)) {
      continue;
    }

    filtered.push(item);
  }

  return removeOrphanHeadings(filtered);
}

function removeOrphanHeadings(items) {
  const result = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];

    if (item.heading || item.separator) {
      let hasContent = false;
      for (let j = i + 1; j < items.length; j++) {
        if (items[j].heading || items[j].separator) break;
        hasContent = true;
        break;
      }
      if (hasContent) result.push(item);
    } else {
      result.push(item);
    }
  }

  return result;
}

export function useFilteredMenu(menuItems) {
  const { user } = useAuth();

  const permissions = useMemo(
    () => user?.permissions ?? [],
    [user?.permissions],
  );

  const userRoleSlug = useMemo(
    () => user?.roleId?.slug ?? '',
    [user?.roleId?.slug],
  );

  const filtered = useMemo(
    () => filterItems(menuItems, permissions, userRoleSlug),
    [menuItems, permissions, userRoleSlug],
  );

  return filtered;
}