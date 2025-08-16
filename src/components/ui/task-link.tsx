"use client";

import React from 'react';
import { useRouter } from 'next/navigation';
import { useTaskManagerStore } from '@/store/task-manager-store';
import Link from 'next/link';

interface TaskLinkProps {
  path: string;
  title: string;
  children: React.ReactNode;
  className?: string;
  onClick?: (e: React.MouseEvent) => void;
  openInNewTask?: boolean;
}

/**
 * TaskLink component for adding entries to the TaskManager
 * 
 * This component allows you to create links that will add a new task to the TaskManager
 * when clicked. It can be used as a replacement for the Next.js Link component when you
 * want to ensure a page is added to the TaskManager with a specific title.
 * 
 * @example
 * <TaskLink path="/tenants/123" title="Edit Tenant: Company ABC">
 *   Edit Tenant
 * </TaskLink>
 */
export default function TaskLink({
  path,
  title,
  children,
  className = '',
  onClick,
  openInNewTask = false
}: TaskLinkProps) {
  const router = useRouter();
  const { addApp, isAppOpen, canHaveMultipleInstances } = useTaskManagerStore();

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();

    // If the path can't have multiple instances and is already open,
    // and we don't want to force a new task, just navigate to it
    if (!openInNewTask && isAppOpen(path) && !canHaveMultipleInstances(path)) {
      router.push(path);
    } else {
      // Add the app to the task manager with the specified title
      // Set manuallyAdded to true to indicate this was added via TaskLink
      addApp(path, title, true);
      router.push(path);
    }

    // Call the onClick handler if provided
    if (onClick) {
      onClick(e);
    }
  };

  return (
    <Link href={path} onClick={handleClick} className={className}>
      {children}
    </Link>
  );
}
