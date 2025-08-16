'use client';

import {create} from 'zustand';

export type UpDownType = "UP" | "DOWN" | "DEGRADED";

export interface ServiceStatus {
    name: string;
    healthy: boolean;
    loading: boolean;
    message?: string;
}

interface ServiceHealthState {
    services: ServiceStatus[];
    isHealthy: boolean;
    isLoading: boolean;
    setServices: (services: ServiceStatus[]) => void;
    checkHealth: () => Promise<void>;
}

export const useServiceHealthStore = create<ServiceHealthState>((set, get) => ({
    services: [
        {name: 'API', healthy: false, loading: true, message: ''},
        {name: 'Keycloak', healthy: false, loading: true, message: ''},
        {name: 'Database', healthy: false, loading: true, message: ''},
        {name: 'Redis', healthy: false, loading: true, message: ''},
    ],
    isHealthy: false,
    isLoading: true,

    setServices: (services: ServiceStatus[]) => {
        const isHealthy = services.every(service => service.healthy);
        const isLoading = services.some(service => service.loading);

        set({
            services,
            isHealthy,
            isLoading
        });
    },

    checkHealth: async () => {
        try {
            const response = await fetch('http://localhost:8080/api/v1/health');
            const serviceHealth = await response.json();

            console.log(serviceHealth);
            const updatedServices: ServiceStatus[] = [
                {
                    name: 'API',
                    healthy: serviceHealth.status === "UP",
                    loading: false,
                    message: serviceHealth.status === "UP" ? "API is operational" : `API is down: ${serviceHealth.status}`
                },
                {
                    name: 'Keycloak',
                    healthy: serviceHealth.services.keycloak.status === "UP",
                    loading: false,
                    message: serviceHealth.services.keycloak.message
                },
                {
                    name: 'Database',
                    healthy: serviceHealth.services.database.status === "UP",
                    loading: false,
                    message: serviceHealth.services.database.message
                },
                {
                    name: 'Redis',
                    healthy: serviceHealth.services.redis.status === "UP",
                    loading: false,
                    message: serviceHealth.services.redis.message
                },
            ];

            get().setServices(updatedServices);
        } catch (error) {
            console.error("Error fetching health status:", error);

            // Set all services as down when there's an error
            const failedServices: ServiceStatus[] = get().services.map(service => ({
                ...service,
                healthy: false,
                loading: false,
                message: `${service.name} is unreachable`
            }));

            get().setServices(failedServices);
        }
    }
}));