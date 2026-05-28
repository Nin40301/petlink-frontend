import React from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useLocation } from 'wouter';

interface PrivateRouteProps {
  children: React.ReactNode;
  requiredType?: 'cliente' | 'prestador' | 'admin' | ('cliente' | 'prestador' | 'admin')[];
}

export function PrivateRoute({ children, requiredType }: PrivateRouteProps) {
  const { isAuthenticated, usuario } = useAuth();
  const [, setLocation] = useLocation();

  // Redirecionar para login se não autenticado
  if (!isAuthenticated || !usuario) {
    React.useEffect(() => {
      setLocation('/login');
    }, [setLocation]);
    return null;
  }

  // Verificar tipo de usuário se especificado
  if (requiredType) {
    const tipos = Array.isArray(requiredType) ? requiredType : [requiredType];
    if (!tipos.includes(usuario.tipo)) {
      React.useEffect(() => {
        setLocation('/');
      }, [setLocation]);
      return null;
    }
  }

  return <>{children}</>;
}
