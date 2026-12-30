'use client';

import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { BRANDING_ACTIVE_KEY, fetchActiveBranding } from '@/data/branding-api';
import {
  applyBrandColors,
  BRANDING_CACHE_KEY,
  DEFAULT_BRANDING,
} from '@/lib/branding';

const BrandingContext = createContext({
  branding: DEFAULT_BRANDING,
  isLoading: true,
});

export const useBranding = () => useContext(BrandingContext);

const setFavicon = (href) => {
  if (typeof document === 'undefined' || !href) return;
  const links = document.querySelectorAll("link[rel~='icon']");
  if (links.length) {
    links.forEach((link) => {
      link.removeAttribute('type'); // png / svg / ico - let the browser sniff it
      link.setAttribute('href', href);
    });
    return;
  }
  const link = document.createElement('link');
  link.rel = 'icon';
  link.href = href;
  document.head.appendChild(link);
};

export function BrandingProvider({ children }) {
  // last known branding (localStorage) - avoids a flash of default logos on reload
  const [cached, setCached] = useState(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(BRANDING_CACHE_KEY);
      if (raw) setCached(JSON.parse(raw));
    } catch {
      /* ignore corrupt cache */
    }
  }, []);

  const { data, isLoading } = useQuery({
    queryKey: [BRANDING_ACTIVE_KEY],
    queryFn: fetchActiveBranding,
    staleTime: 5 * 60 * 1000,
    retry: 1,
    refetchOnWindowFocus: false,
  });

  const branding = useMemo(() => {
    const merged = { ...DEFAULT_BRANDING, ...(data || cached || {}) };
    merged.name = merged.name?.trim() || DEFAULT_BRANDING.name;
    return merged;
  }, [data, cached]);

  useEffect(() => {
    applyBrandColors(branding);
    setFavicon(branding.favicon);
  }, [branding]);

  // Keep the browser tab title synced with the active branding name even after
  // Next.js App Router updates <title> from static metadata on hydration / navigation.
  useEffect(() => {
    if (typeof document === 'undefined' || !branding.name) return;
    const sep = ' | ';
    const syncTitle = () => {
      const current = document.title || '';
      const parts = current.split(sep);
      const next =
        parts.length > 1
          ? `${parts.slice(0, -1).join(sep)}${sep}${branding.name}`
          : branding.name;
      if (current !== next) document.title = next;
    };

    syncTitle();
    const observer = new MutationObserver(syncTitle);
    observer.observe(document.head, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return () => observer.disconnect();
  }, [branding.name]);

  useEffect(() => {
    if (!data) return;
    try {
      localStorage.setItem(BRANDING_CACHE_KEY, JSON.stringify(data));
    } catch {
      /* storage full / blocked */
    }
  }, [data]);

  const value = useMemo(() => ({ branding, isLoading }), [branding, isLoading]);

  return (
    <BrandingContext.Provider value={value}>
      {children}
    </BrandingContext.Provider>
  );
}
