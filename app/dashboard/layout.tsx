import { AuthRouteGuard } from '@/components/auth/route-guard';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return <AuthRouteGuard roles={['STUDENT']}>{children}</AuthRouteGuard>;
}
