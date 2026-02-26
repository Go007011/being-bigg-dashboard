'use client';

import { useMemo } from 'react';
import type { NavItem } from '@/types';

/**
 * Navigation filtering with auth disabled.
 * All org/role/permission checks are bypassed.
 */
export function useFilteredNavItems(items: NavItem[]) {
  return useMemo(() => {
    return items.map((item) => {
      if (!item.items || item.items.length === 0) {
        return item;
      }

      return {
        ...item,
        items: item.items
      };
    });
  }, [items]);
}
