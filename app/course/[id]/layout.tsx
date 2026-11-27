import { AuthRouteGuard } from '@/components/auth/route-guard';

export default function CourseLayout({ children }: { children: React.ReactNode }) {
  return <AuthRouteGuard roles={['ADMIN', 'INSTRUCTOR', 'STUDENT']}>{children}</AuthRouteGuard>;
}
