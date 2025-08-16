"use client";

import React, {useState} from 'react';
import {Button} from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu';
import {Check, Edit, Layers, X} from 'lucide-react';
import {useRouter} from 'next/navigation';
import {Dialog, DialogContent, DialogHeader, DialogTitle} from '@/components/ui/dialog';
import {Input} from '@/components/ui/input';
import {useTaskManagerWithPathTracking} from '@/store/task-manager-store';
import {useServiceHealthStore} from '@/store/service-health-store';

export default function TaskManager() {
    const {openApps, currentApp, switchToApp, removeApp, updateAppTitle} = useTaskManagerWithPathTracking();
    const {isHealthy} = useServiceHealthStore();
    const router = useRouter();
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [editingAppId, setEditingAppId] = useState<string | null>(null);
    const [newTitle, setNewTitle] = useState("");

    // Sort the apps to ensure the dashboard app is always first
    const sortedApps = [...openApps].sort((a, b) => {
        // Dashboard app (path '/') always comes first
        if (a.path === '/') return -1;
        if (b.path === '/') return 1;

        // Then sort by timestamp (most recent first)
        return b.timestamp - a.timestamp;
    });

    // No need to show the task manager if there are no open apps
    if (openApps.length === 0) {
        return null;
    }

    const handleSwitchToApp = (id: string) => {
        const app = openApps.find(app => app.id === id);
        if (app) {
            switchToApp(id);
            router.push(app.path);
            setIsDialogOpen(false);
        }
    };

    const handleCloseApp = (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Prevent triggering the parent click event
        const nextApp = removeApp(id);

        // If there's a next app to navigate to, do it
        if (nextApp) {
            router.push(nextApp.path);
        }
    };

    const handleStartEditing = (e: React.MouseEvent, id: string) => {
        e.stopPropagation(); // Prevent triggering the parent click event
        const app = openApps.find(app => app.id === id);
        if (app) {
            setEditingAppId(id);
            setNewTitle(app.title);
        }
    };

    const handleSaveTitle = (e: React.MouseEvent | React.KeyboardEvent, id: string) => {
        e.stopPropagation(); // Prevent triggering the parent click event
        if (newTitle.trim()) {
            updateAppTitle(id, newTitle.trim());
            setEditingAppId(null);
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent, id: string) => {
        if (e.key === 'Enter') {
            handleSaveTitle(e, id);
        } else if (e.key === 'Escape') {
            setEditingAppId(null);
        }
    };

    if (!isHealthy) {
        return null;
    }
    return (
        <>
            {/* Dropdown for quick access */}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                        <Layers className="h-5 w-5"/>
                        {openApps.length > 1 && (
                            <span
                                className="absolute top-0 right-0 h-4 w-4 rounded-full bg-primary text-[10px] flex items-center justify-center text-primary-foreground">
                {openApps.length}
              </span>
                        )}
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Open Apps</DropdownMenuLabel>
                    <DropdownMenuSeparator/>
                    {sortedApps.map(app => (
                        <DropdownMenuItem
                            key={app.id}
                            className={`flex justify-between items-center ${currentApp?.id === app.id ? 'bg-accent' : ''}`}
                            onClick={() => handleSwitchToApp(app.id)}
                        >
                            {editingAppId === app.id ? (
                                <div className="flex items-center max-w-[150px]" onClick={(e) => e.stopPropagation()}>
                                    <Input
                                        value={newTitle}
                                        onChange={(e) => setNewTitle(e.target.value)}
                                        onKeyDown={(e) => handleKeyDown(e, app.id)}
                                        className="h-6 text-xs"
                                        autoFocus
                                    />
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5 ml-1"
                                        onClick={(e) => handleSaveTitle(e, app.id)}
                                    >
                                        <Check className="h-3 w-3"/>
                                    </Button>
                                </div>
                            ) : (
                                <div className="flex items-center max-w-[150px]">
                                    <span className="truncate">{app.title}</span>
                                    <Button
                                        variant="ghost"
                                        size="icon"
                                        className="h-5 w-5 ml-1"
                                        onClick={(e) => handleStartEditing(e, app.id)}
                                    >
                                        <Edit className="h-2 w-2"/>
                                    </Button>
                                </div>
                            )}
                            {app.path !== "/" && (
                                <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-5 w-5 ml-2 hover:bg-destructive hover:text-destructive-foreground rounded-full"
                                    onClick={(e) => handleCloseApp(e, app.id)}
                                >
                                    <X className="h-3 w-3"/>
                                </Button>
                            )}
                        </DropdownMenuItem>
                    ))}
                    <DropdownMenuSeparator/>
                    <DropdownMenuItem onClick={() => setIsDialogOpen(true)}>
                        View All Apps
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>

            {/* Full-screen dialog for iOS-like task manager */}
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                <DialogContent className="sm:max-w-[90vw] max-h-[80vh] overflow-y-auto">
                    <DialogHeader>
                        <DialogTitle>Task Manager</DialogTitle>
                    </DialogHeader>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 p-4">
                        {sortedApps.map(app => (
                            <div
                                key={app.id}
                                className={`relative border rounded-lg p-4 cursor-pointer hover:bg-accent transition-colors ${
                                    currentApp?.id === app.id ? 'border-primary' : 'border-border'
                                }`}
                                onClick={() => handleSwitchToApp(app.id)}
                            >
                                <div className="flex justify-between items-start">
                                    {editingAppId === app.id ? (
                                        <div className="flex items-center max-w-[80%]">
                                            <Input
                                                value={newTitle}
                                                onChange={(e) => setNewTitle(e.target.value)}
                                                onKeyDown={(e) => handleKeyDown(e, app.id)}
                                                className="h-7 text-sm"
                                                onClick={(e) => e.stopPropagation()}
                                                autoFocus
                                            />
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 ml-1"
                                                onClick={(e) => handleSaveTitle(e, app.id)}
                                            >
                                                <Check className="h-4 w-4"/>
                                            </Button>
                                        </div>
                                    ) : (
                                        <div className="flex items-center max-w-[80%]">
                                            <h3 className="font-medium truncate">{app.title}</h3>
                                            <Button
                                                variant="ghost"
                                                size="icon"
                                                className="h-6 w-6 ml-1"
                                                onClick={(e) => handleStartEditing(e, app.id)}
                                            >
                                                <Edit className="h-3 w-3"/>
                                            </Button>
                                        </div>
                                    )}
                                    {app.path !== "/" && (
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="h-6 w-6 hover:bg-destructive hover:text-destructive-foreground rounded-full absolute top-2 right-2"
                                            onClick={(e) => handleCloseApp(e, app.id)}
                                        >
                                            <X className="h-4 w-4"/>
                                        </Button>
                                    )}
                                </div>
                                <p className="text-xs text-muted-foreground mt-2 truncate">{app.path}</p>
                                <div className="mt-4 text-xs text-muted-foreground">
                                    {new Date(app.timestamp).toLocaleTimeString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </DialogContent>
            </Dialog>
        </>
    );
}
