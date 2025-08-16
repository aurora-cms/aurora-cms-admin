'use client';

import React from "react";
import SwipeablePanes from "@/components/ui/swipeable-panes";
import TenantsPane from "@/components/panes/tenants-pane";
import SitesPane from "@/components/panes/sites-pane";
import UtilitiesPane from "@/components/panes/utilities-pane";
import { useDashboardStore } from "@/store/dashboard-store";

interface DashboardClientProps {
  isAdmin: boolean;
}

export default function DashboardClient({ isAdmin }: DashboardClientProps) {
  const { activePane, setActivePane } = useDashboardStore();

  // Define panes based on user role
  const panes = isAdmin
    ? [
        // Utilities Pane (Left)
        <UtilitiesPane key="utilities" />,

        // Sites Pane (Middle - Default)
        <SitesPane key="sites" />,

        // Tenants Pane (Right)
        <TenantsPane key="tenants" />
      ]
    : [
        // Non-admin users only see Sites and limited Utilities
        <UtilitiesPane key="utilities" />,
        <SitesPane key="sites" />
      ];

  // Ensure the active pane is valid for the current number of panes
  // This handles cases where the user role changes and reduces available panes
  const validActivePane = Math.min(activePane, panes.length - 1);

  return (
    <div className="relative flex flex-1 items-center justify-center w-full h-full">
      {/* Swipeable Panes Container */}
      <div className="relative flex-1 max-w-4xl py-5 mx-auto z-10 w-full h-full">
        <SwipeablePanes 
          initialPane={validActivePane} 
          onPaneChange={(index) => setActivePane(index)}
        >
          {panes}
        </SwipeablePanes>
      </div>
    </div>
  );
}
