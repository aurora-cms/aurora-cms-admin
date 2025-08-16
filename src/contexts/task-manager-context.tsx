"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { usePathname } from 'next/navigation';

// Define the structure for an open app/page
export interface OpenApp {
  id: string;
  path: string;
  title: string;
  timestamp: number;
}

// Define the context type
interface TaskManagerContextType {
  openApps: OpenApp[];
  currentApp: OpenApp | null;
  addApp: (path: string, title: string) => void;
  removeApp: (id: string) => OpenApp | null;
  switchToApp: (id: string) => void;
  isAppOpen: (path: string) => boolean;
  updateAppTitle: (id: string, title: string) => void;
  canHaveMultipleInstances: (path: string) => boolean;
}

// Create the context with a default value
const TaskManagerContext = createContext<TaskManagerContextType | undefined>(undefined);

// Provider component
export function TaskManagerProvider({ children }: { children: ReactNode }) {
  const [openApps, setOpenApps] = useState<OpenApp[]>([]);
  const [currentApp, setCurrentApp] = useState<OpenApp | null>(null);
  const pathname = usePathname();

  // Initialize the dashboard app when the component mounts
  useEffect(() => {
    // Check if the dashboard app is already in the list
    const dashboardApp = openApps.find(app => app.path === '/');

    if (!dashboardApp) {
      // If not, add it
      const newDashboardApp: OpenApp = {
        id: 'dashboard',
        path: '/',
        title: 'Dashboard',
        timestamp: Date.now(),
      };

      setOpenApps(prev => [newDashboardApp, ...prev]);

      // If there's no current app, set the dashboard as current
      if (!currentApp) {
        setCurrentApp(newDashboardApp);
      }
    }
  }, []);

  // List of paths that can have multiple instances
  const multiInstancePaths = [
    '/tenants/new',
    '/sites/new',
    '/templates/new',
    '/themes/new'
  ];

  // Map of paths to human-friendly titles
  const pathToTitleMap: Record<string, string> = {
    '/': 'Dashboard',
    '/settings': 'Settings',
    '/users': 'Users',
    '/security': 'Security',
    '/analytics': 'Analytics',
    '/tenants': 'All Tenants',
    '/tenants/new': 'Create a New Tenant',
    '/tenants/manage': 'Manage Tenants',
    '/sites': 'All Sites',
    '/sites/new': 'New Site',
    '/templates': 'Templates',
    '/themes': 'Themes',
  };

  // Effect to track current path and update current app
  useEffect(() => {
    if (pathname) {
      // Check if this path is already in our open apps
      const existingApp = openApps.find(app => app.path === pathname);

      // Check if this path can have multiple instances
      const allowMultiple = canHaveMultipleInstances(pathname);

      if (existingApp && !allowMultiple) {
        // If it exists and can't have multiple instances, just set it as current
        setCurrentApp(existingApp);
      } else {
        // If it's a new path or can have multiple instances, add it to open apps
        // Use our mapping for a human-friendly title if available
        let defaultTitle;

        if (pathname in pathToTitleMap) {
          defaultTitle = pathToTitleMap[pathname];

          // For multiple instances, add a counter to the title
          if (allowMultiple) {
            const instanceCount = openApps.filter(app => app.path === pathname).length + 1;
            if (instanceCount > 1) {
              defaultTitle = `${defaultTitle} (${instanceCount})`;
            }
          }
        } else {
          // Fall back to the last path segment if no mapping exists
          const pathSegments = pathname.split('/').filter(Boolean);
          defaultTitle = pathSegments.length > 0 
            ? pathSegments[pathSegments.length - 1].charAt(0).toUpperCase() + 
              pathSegments[pathSegments.length - 1].slice(1)
            : 'Home';

          // For multiple instances, add a counter to the title
          if (allowMultiple) {
            const instanceCount = openApps.filter(app => app.path === pathname).length + 1;
            if (instanceCount > 1) {
              defaultTitle = `${defaultTitle} (${instanceCount})`;
            }
          }
        }

        const newApp: OpenApp = {
          id: Date.now().toString(),
          path: pathname,
          title: defaultTitle,
          timestamp: Date.now(),
        };

        setOpenApps(prev => [...prev, newApp]);
        setCurrentApp(newApp);
      }
    }
  }, [pathname]);

  // Add a new app to the list
  const addApp = (path: string, title: string) => {
    const existingApp = openApps.find(app => app.path === path);
    const allowMultiple = canHaveMultipleInstances(path);

    if (!existingApp || allowMultiple) {
      // If no title is provided, use our mapping
      let appTitle = title;
      if (!appTitle && path in pathToTitleMap) {
        appTitle = pathToTitleMap[path];
      }

      // For multiple instances, add a counter to the title
      if (allowMultiple && existingApp) {
        const instanceCount = openApps.filter(app => app.path === path).length + 1;
        if (instanceCount > 1) {
          appTitle = `${appTitle} (${instanceCount})`;
        }
      }

      const newApp: OpenApp = {
        id: Date.now().toString(),
        path,
        title: appTitle,
        timestamp: Date.now(),
      };

      setOpenApps(prev => [...prev, newApp]);
      setCurrentApp(newApp);
    } else {
      // If it already exists and can't have multiple instances, just make it current
      setCurrentApp(existingApp);
    }
  };

  // Remove an app from the list
  const removeApp = (id: string): OpenApp | null => {
    // Prevent removing the dashboard app
    if (id === 'dashboard') {
      return null;
    }

    setOpenApps(prev => prev.filter(app => app.id !== id));

    // If we're removing the current app, switch to the dashboard app if it exists,
    // otherwise switch to the most recent one
    if (currentApp && currentApp.id === id) {
      const remainingApps = openApps.filter(app => app.id !== id);

      // Find the dashboard app
      const dashboardApp = remainingApps.find(app => app.path === '/');

      if (dashboardApp) {
        // If the dashboard app exists, switch to it
        setCurrentApp(dashboardApp);
        return dashboardApp;
      } else if (remainingApps.length > 0) {
        // If no dashboard app but other apps exist, switch to the most recent one
        const sortedApps = [...remainingApps].sort((a, b) => b.timestamp - a.timestamp);
        const nextApp = sortedApps[0];
        setCurrentApp(nextApp);
        return nextApp;
      } else {
        setCurrentApp(null);
        return null;
      }
    }
    return null;
  };

  // Switch to a specific app
  const switchToApp = (id: string) => {
    const app = openApps.find(app => app.id === id);
    if (app) {
      // Update the timestamp when switching to an app
      const updatedApp = { ...app, timestamp: Date.now() };
      setOpenApps(prev => 
        prev.map(a => a.id === id ? updatedApp : a)
      );
      setCurrentApp(updatedApp);
    }
  };

  // Check if an app is already open
  const isAppOpen = (path: string) => {
    return openApps.some(app => app.path === path);
  };

  // Check if a path can have multiple instances
  const canHaveMultipleInstances = (path: string) => {
    return multiInstancePaths.includes(path);
  };

  // Update the title of an app
  const updateAppTitle = (id: string, title: string) => {
    const app = openApps.find(app => app.id === id);
    if (app) {
      const updatedApp = { ...app, title };
      setOpenApps(prev => 
        prev.map(a => a.id === id ? updatedApp : a)
      );
      if (currentApp && currentApp.id === id) {
        setCurrentApp(updatedApp);
      }
    }
  };

  return (
    <TaskManagerContext.Provider
      value={{
        openApps,
        currentApp,
        addApp,
        removeApp,
        switchToApp,
        isAppOpen,
        updateAppTitle,
        canHaveMultipleInstances,
      }}
    >
      {children}
    </TaskManagerContext.Provider>
  );
}

// Custom hook to use the task manager context
export function useTaskManager() {
  const context = useContext(TaskManagerContext);
  if (context === undefined) {
    throw new Error('useTaskManager must be used within a TaskManagerProvider');
  }
  return context;
}
