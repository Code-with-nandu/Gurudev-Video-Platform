import { AuthRouteGuard } from '@/components/auth/route-guard';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AuthRouteGuard roles={['ADMIN', 'INSTRUCTOR']}>{children}</AuthRouteGuard>;
}
