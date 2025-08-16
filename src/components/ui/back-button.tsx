"use client";

import React from 'react';
import { Button } from "@/components/ui/button";
import TaskLink from "@/components/ui/task-link";
import { ArrowLeftIcon } from "lucide-react";

interface BackButtonProps {
  path: string;
  title: string;
}

export default function BackButton({ path, title }: BackButtonProps) {
  return (
    <TaskLink path={path} title={title}>
      <Button 
        variant="outline" 
        size="icon" 
        className="mb-4 hover:cursor-pointer rounded-full outline-1"
        title={title}
      >
        <ArrowLeftIcon />
      </Button>
    </TaskLink>
  );
}