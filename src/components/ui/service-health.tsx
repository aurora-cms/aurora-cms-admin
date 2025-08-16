'use client';

import { useEffect, useState } from 'react';
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useServiceHealthStore, ServiceStatus } from '@/store/service-health-store';

export default function ServiceHealth() {
    const { services, isHealthy, isLoading, checkHealth } = useServiceHealthStore();
    const [open, setOpen] = useState(false);

    useEffect(() => {
        // Check health status when component mounts
        checkHealth();

        // Set up interval to check health status periodically
        const interval = setInterval(checkHealth, 60000); // Check every 60 seconds

        // Clean up interval when component unmounts
        return () => clearInterval(interval);
    }, [checkHealth]);

    const allHealthy = isHealthy;
    const anyLoading = isLoading;

    const getStatusIcon = () => {
        if (anyLoading) {
            return <Loader2 className="h-4 w-4 animate-spin" />;
        }
        return allHealthy 
            ? <CheckCircle strokeWidth={3}/>
            : <AlertCircle strokeWidth={3} />;
    };

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button 
                    className={`rounded-full w-10 h-10 p-0 font-bold ${
                        anyLoading 
                            ? 'bg-blue-500 hover:bg-blue-600' 
                            : allHealthy 
                                ? 'text-green-500 bg-white hover:bg-green-600 border-3 border-green-600 hover:text-white' 
                                : 'text-red-500 bg-white hover:bg-red-600 border-3 border-red-600 hover:text-white'
                    }`}
                    aria-label="Show service health status"
                >
                    {getStatusIcon()}
                </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80 outline-2 outline-accent">
                <div className="space-y-2">
                    <h4 className="font-medium leading-none mb-2">Service Health Status</h4>
                    <div className="space-y-1">
                        {services.map((service) => (
                            <div key={service.name} className="flex items-center justify-between py-1">
                                <div className="flex items-center">
                                    {service.loading ? (
                                        <Loader2 className="h-4 w-4 mr-2 text-blue-500 animate-spin" />
                                    ) : service.healthy ? (
                                        <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                                    ) : (
                                        <AlertCircle className="h-4 w-4 mr-2 text-red-500" />
                                    )}
                                    <span>{service.name}</span>
                                </div>
                                <span className="text-xs text-muted-foreground">
                                    {service.loading ? "Checking..." : service.message}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>
            </PopoverContent>
        </Popover>
    );
}
