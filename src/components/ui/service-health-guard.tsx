'use client';

import { useServiceHealthStore } from '@/store/service-health-store';
import { ReactNode } from 'react';
import { AlertCircle } from 'lucide-react';

interface ServiceHealthGuardProps {
  children: ReactNode;
  fallback?: ReactNode;
  excludePaths?: string[];
}

export default function ServiceHealthGuard({ 
  children, 
  fallback,
  excludePaths = ['/login']
}: ServiceHealthGuardProps) {
  const { isHealthy, isLoading, services } = useServiceHealthStore();
  const pathname = typeof window !== 'undefined' ? window.location.pathname : '';
  
  // Don't block excluded paths like login
  if (excludePaths.some(path => pathname.startsWith(path))) {
    return <>{children}</>;
  }
  
  // If still loading, show the children to avoid flickering
  if (isLoading) {
    return <>{children}</>;
  }
  
  // If services are healthy, show the children
  if (isHealthy) {
    return <>{children}</>;
  }
  
  // If services are unhealthy, show the fallback or a default message
  return fallback || (
    <div className="flex flex-col items-center justify-center h-full w-full p-8 text-center">
      <div className="bg-destructive/10 p-8 rounded-lg max-w-md">
        <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
        <h2 className="text-2xl font-bold mb-4">Service Unavailable</h2>
        <p className="mb-6">
          We're experiencing technical difficulties. Our team has been notified and is working to resolve the issue.
        </p>
        <div className="text-left bg-background/50 p-4 rounded-md">
          <h3 className="font-semibold mb-2">Service Status:</h3>
          <ul className="space-y-2">
            {services.map(service => (
              <li key={service.name} className="flex items-center">
                <span className={`w-3 h-3 rounded-full mr-2 ${service.healthy ? 'bg-green-500' : 'bg-red-500'}`}></span>
                <span className="font-medium">{service.name}:</span>
                <span className="ml-2 text-sm">{service.message}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}