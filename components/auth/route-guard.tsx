'use client';

import { useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { Role, useAuth } from '@/lib/auth-context';

export function AuthRouteGuard({
  children,
  roles,
}: {
  children: React.ReactNode;
  roles?: Role[];
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const authorized = !!user && (!roles?.length || roles.includes(user.role));

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (roles?.length && !roles.includes(user.role)) {
      router.replace(user.role === 'STUDENT' ? '/dashboard' : '/admin/courses');
    }
  }, [loading, user, roles, pathname, router]);

  if (loading || !authorized) {
    return (
      <div className="min-h-screen grid place-items-center text-sm text-muted-foreground">
        Verifying your account…
      </div>
    );
  }

  return children;
}
