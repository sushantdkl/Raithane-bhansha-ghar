'use client';

import { useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { panelHref } from './panel-path.js';

export function usePanelRouter() {
  const router = useRouter();
  const pathname = usePathname();
  return useMemo(() => ({
    push: (href, options) => router.push(panelHref(pathname, href), options),
    replace: (href, options) => router.replace(panelHref(pathname, href), options),
    back: () => router.back(),
    forward: () => router.forward(),
    refresh: () => router.refresh(),
    prefetch: (href, options) => router.prefetch(panelHref(pathname, href), options),
  }), [pathname, router]);
}
