'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface DashboardState {
  activePane: number;
  setActivePane: (pane: number) => void;
}

export const useDashboardStore = create<DashboardState>()(
  persist(
    (set) => ({
      activePane: 1, // Default to middle pane (index 1)
      
      setActivePane: (pane: number) => {
        set({ activePane: pane });
      },
    }),
    {
      name: 'dashboard-storage', // unique name for localStorage
      partialize: (state) => ({ activePane: state.activePane }),
    }
  )
);