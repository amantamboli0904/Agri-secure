import { useEffect } from 'react';
import type { AuthRole, AuthSession } from '../types';

/**
 * CLIENT-SIDE PROTECTED ROUTE GUARD
 *
 * TODO (Production Migration):
 * Replace client-side route guard with server-validated route protection and
 * Firebase Auth ID Token custom-claim verification (`request.auth.token.role`)
 * or Express middleware verifying signed HTTP-only JWT cookies on every request.
 */

export function getHomePathForRole(role: AuthRole): string {
  switch (role) {
    case 'farmer':
      return '/farmer/verify';
    case 'manufacturer':
      return '/manufacturer/products';
    case 'government':
      return '/government/dashboard';
  }
}

interface ProtectedRouteProps {
  session: AuthSession | null;
  allowedRole: AuthRole;
  onRedirect: (targetPath: string, accessDeniedMessage?: string) => void;
  accessDeniedText: string;
  children: React.ReactNode;
}

export function ProtectedRoute({
  session,
  allowedRole,
  onRedirect,
  accessDeniedText,
  children,
}: ProtectedRouteProps) {
  useEffect(() => {
    if (!session) {
      onRedirect('/');
      return;
    }
    if (session.role !== allowedRole) {
      onRedirect(getHomePathForRole(session.role), accessDeniedText);
    }
  }, [session, allowedRole, onRedirect, accessDeniedText]);

  if (!session || session.role !== allowedRole) {
    return null;
  }

  return <>{children}</>;
}
