'use client';

import { useEffect, useMemo, useState } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { ShieldX } from 'lucide-react';
import { CASHIER_MODULES, cashierPermissionForPath } from '@/lib/cashier-access.js';

export default function CashierLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const [capabilities, setCapabilities] = useState(null);
  const [failed, setFailed] = useState(false);
  const requiredPermission = useMemo(() => cashierPermissionForPath(pathname), [pathname]);

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem('pos_token');
    fetch('/api/auth/capabilities', { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        if (!response.ok) throw new Error('permission_load_failed');
        return response.json();
      })
      .then((data) => { if (!cancelled) setCapabilities(data.capabilities || {}); })
      .catch(() => { if (!cancelled) setFailed(true); });
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    if (!capabilities || !requiredPermission || capabilities[requiredPermission] === true) return;
    const fallback = CASHIER_MODULES.find((module) => capabilities[module.key] === true)?.path;
    if (fallback && fallback !== pathname) router.replace(fallback);
  }, [capabilities, pathname, requiredPermission, router]);

  if (failed) {
    return <main className="grid min-h-screen place-items-center bg-gray-50 p-6"><div className="max-w-md text-center"><ShieldX className="mx-auto h-10 w-10 text-red-600" /><h1 className="mt-4 text-xl font-semibold text-gray-950">Could not verify access</h1><p className="mt-2 text-sm text-gray-600">Sign in again or ask an administrator to check cashier permissions.</p><button type="button" onClick={() => router.replace('/login')} className="mt-5 h-11 rounded-lg bg-gray-950 px-5 text-sm font-semibold text-white hover:bg-black focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2">Return to sign in</button></div></main>;
  }

  if (!capabilities) return <main className="min-h-screen bg-gray-50" aria-busy="true"><span className="sr-only">Loading cashier permissions…</span></main>;

  if (requiredPermission && capabilities[requiredPermission] !== true) {
    const hasFallback = CASHIER_MODULES.some((module) => capabilities[module.key] === true);
    if (hasFallback) return <main className="min-h-screen bg-gray-50" aria-busy="true"><span className="sr-only">Opening an allowed cashier module…</span></main>;
    return <main className="grid min-h-screen place-items-center bg-gray-50 p-6"><div className="max-w-md text-center"><ShieldX className="mx-auto h-10 w-10 text-amber-600" /><h1 className="mt-4 text-xl font-semibold text-gray-950">No cashier modules assigned</h1><p className="mt-2 text-sm text-gray-600">An administrator needs to grant this cashier access from Staff Permissions.</p></div></main>;
  }

  return children;
}
