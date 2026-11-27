import { AuthRouteGuard } from '@/components/auth/route-guard';

export default function AdminUsersLayout({ children }: { children: React.ReactNode }) {
  return <AuthRouteGuard roles={['ADMIN']}>{children}</AuthRouteGuard>;
}
