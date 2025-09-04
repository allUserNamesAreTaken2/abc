import { useAuth } from '@/hooks/use-auth';
import { useLocation } from 'wouter';
import { useEffect } from 'react';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiresCreatorProfile?: boolean;
}

export function ProtectedRoute({ children, requiresCreatorProfile = false }: ProtectedRouteProps) {
  const { isAuthenticated, creator } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthenticated) {
      setLocation('/login');
      return;
    }

    if (requiresCreatorProfile && !creator) {
      setLocation('/register');
      return;
    }
  }, [isAuthenticated, creator, requiresCreatorProfile, setLocation]);

  if (!isAuthenticated) {
    return null;
  }

  if (requiresCreatorProfile && !creator) {
    return null;
  }

  return <>{children}</>;
}
