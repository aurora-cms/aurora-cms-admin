'use client';

import { create } from 'zustand';
import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

// Define the structure for an open app/page
export interface OpenApp {
  id: string;
  path: string;
  title: string;
  timestamp: number;
  manuallyAdded?: boolean;
}

interface TaskManagerState {
  openApps: OpenApp[];
  currentApp: OpenApp | null;
  addApp: (path: string, title: string, manuallyAdded?: boolean) => void;
  removeApp: (id: string) => OpenApp | null;
  switchToApp: (id: string) => void;
  isAppOpen: (path: string) => boolean;
  updateAppTitle: (id: string, title: string) => void;
  canHaveMultipleInstances: (path: string) => boolean;
  initializeDashboard: () => void;
  dashboardInitialized: boolean;
}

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

// Paths that should be excluded from task manager
const excludedPaths = [
  '/login'
];

export const useTaskManagerStore = create<TaskManagerState>((set, get) => ({
  openApps: [],
  currentApp: null,
  dashboardInitialized: false,

  // Initialize the dashboard app
  initializeDashboard: () => {
    if (get().dashboardInitialized) return;

    const dashboardApp: OpenApp = {
      id: 'dashboard',
      path: '/',
      title: 'Dashboard',
      timestamp: Date.now(),
    };

    set(state => ({
      openApps: [dashboardApp, ...state.openApps],
      currentApp: state.currentApp || dashboardApp,
      dashboardInitialized: true
    }));
  },

  // Add a new app to the list
  addApp: (path: string, title: string, manuallyAdded: boolean = false) => {
    // Don't add excluded paths
    if (excludedPaths.includes(path)) return;

    const { openApps } = get();
    const existingApp = openApps.find(app => app.path === path);
    const allowMultiple = get().canHaveMultipleInstances(path);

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
        manuallyAdded
      };

      set(state => ({
        openApps: [...state.openApps, newApp],
        currentApp: newApp
      }));
    } else {
      // If it already exists and can't have multiple instances, just make it current
      set({ currentApp: existingApp });
    }
  },

  // Remove an app from the list
  removeApp: (id: string): OpenApp | null => {
    // Prevent removing the dashboard app
    if (id === 'dashboard') {
      return null;
    }

    const { openApps, currentApp } = get();
    set({ openApps: openApps.filter(app => app.id !== id) });

    // If we're removing the current app, switch to the dashboard app if it exists,
    // otherwise switch to the most recent one
    if (currentApp && currentApp.id === id) {
      const remainingApps = openApps.filter(app => app.id !== id);

      // Find the dashboard app
      const dashboardApp = remainingApps.find(app => app.path === '/');

      if (dashboardApp) {
        // If the dashboard app exists, switch to it
        set({ currentApp: dashboardApp });
        return dashboardApp;
      } else if (remainingApps.length > 0) {
        // If no dashboard app but other apps exist, switch to the most recent one
        const sortedApps = [...remainingApps].sort((a, b) => b.timestamp - a.timestamp);
        const nextApp = sortedApps[0];
        set({ currentApp: nextApp });
        return nextApp;
      } else {
        set({ currentApp: null });
        return null;
      }
    }
    return null;
  },

  // Switch to a specific app
  switchToApp: (id: string) => {
    const { openApps } = get();
    const app = openApps.find(app => app.id === id);
    if (app) {
      // Update the timestamp when switching to an app
      const updatedApp = { ...app, timestamp: Date.now() };
      set(state => ({
        openApps: state.openApps.map(a => a.id === id ? updatedApp : a),
        currentApp: updatedApp
      }));
    }
  },

  // Check if an app is already open
  isAppOpen: (path: string) => {
    return get().openApps.some(app => app.path === path);
  },

  // Check if a path can have multiple instances
  canHaveMultipleInstances: (path: string) => {
    return multiInstancePaths.includes(path);
  },

  // Update the title of an app
  updateAppTitle: (id: string, title: string) => {
    const { openApps, currentApp } = get();
    const app = openApps.find(app => app.id === id);
    if (app) {
      const updatedApp = { ...app, title };
      set(state => ({
        openApps: state.openApps.map(a => a.id === id ? updatedApp : a),
        currentApp: currentApp && currentApp.id === id ? updatedApp : currentApp
      }));
    }
  }
}));

// Hook to track current path and update task manager
export function useTaskManagerWithPathTracking() {
  const pathname = usePathname();
  const store = useTaskManagerStore();

  // Use a ref to store the initialization status to avoid dependency issues
  const initialized = useRef(false);

  // Initialize dashboard only once
  useEffect(() => {
    if (!initialized.current) {
      store.initializeDashboard();
      initialized.current = true;
    }
  }, []);

  // Use a separate effect for path tracking with minimal dependencies
  useEffect(() => {
    // Skip if no pathname or it's an excluded path
    if (!pathname || excludedPaths.includes(pathname)) {
      return;
    }

    // Skip if dashboard isn't initialized yet
    if (!store.dashboardInitialized) {
      return;
    }

    // Check if this path is already in our open apps
    const existingApp = store.openApps.find(app => app.path === pathname);

    // Only switch to existing apps, don't add new ones automatically
    if (existingApp) {
      store.switchToApp(existingApp.id);
    }
    // We no longer automatically add new tasks - they must be added explicitly via TaskLink
  }, [pathname]);

  return store;
}
