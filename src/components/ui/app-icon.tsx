"use client";

import React, { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import TaskLink from "@/components/ui/task-link";

interface AppIconProps {
  href: string;
  icon: ReactNode;
  label: string;
}

export function AppIcon({ href, icon, label }: AppIconProps) {
  return (
    <TaskLink path={href} title={label}>
      <Card className="flex flex-col items-center justify-center p-2 hover:bg-accent transition-colors cursor-pointer">
        <CardContent className="p-0 py-2 flex flex-col items-center justify-center text-center">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center mb-2">
            <div className="text-white">{icon}</div>
          </div>
          <span className="text-xs text-center line-clamp-2">{label}</span>
        </CardContent>
      </Card>
    </TaskLink>
  );
}