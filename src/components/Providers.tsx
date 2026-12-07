'use client';

import { SessionProvider } from 'next-auth/react';
import { useEffect } from 'react';

export function Providers({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    // Load Bootstrap JS bundle on client for modals, dropdowns, collapse
    import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);

  return <SessionProvider>{children}</SessionProvider>;
}
