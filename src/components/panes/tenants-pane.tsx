"use client";

import {useEffect, useState} from "react";
import SectionedPane, {Section} from "@/components/ui/sectioned-pane";
import {Cog, Database} from "lucide-react";

type Tenant = {
    id: number;
    name: string;
    description: string;
    status: string;
    createdAt: string;
    updatedAt: string;
    sites?: any[];

}
export default function TenantsPane() {
    const [tenants, setTenants] = useState<Tenant[] | null>([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        const fetchTenants = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:8080/api/v1/tenants', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`Error fetching tenants: ${response.statusText}`);
                }

                const responseData = await response.json();
                setTenants(responseData.tenants || []);
            } catch (error) {
                console.error("Error fetching tenants:", error);
                setError(error instanceof Error ? error.message : "Unknown error");
            } finally {
                setLoading(false);
            }
        };

        fetchTenants();
    }, []);

    const tenantGroups = {
        "" : tenants // Default group (no group)
    };

    if (loading) {
        return <div className="p-4">Loading tenants...</div>;
    }
    if (error) {
        return <div className="p-4 text-red-500">Error: {error}</div>;
    }

    const sections: Section[] = [
        {
            title: "Management",
            description: "Manage tenants and their settings",
            icon: Cog,
            content: [
                {
                    title: "New Tenant",
                    description: "Create a new tenant",
                    icon: Cog,
                    key: "new-tenant",
                    href: "/tenants/new",
                    label: "New Tenant"
                },
                {
                    title: "Tenant Groups",
                    description: "Manage tenant groups",
                    icon: Cog,
                    key: "tenant-groups",
                    href: "/tenant-groups",
                    label: "Tenant Groups"
                },
                {
                    title: "Tenant Users",
                    description: "Manage users for tenants",
                    icon: Cog,
                    key: "tenant-users",
                    href: "/tenant-users",
                    label: "Tenant Users"
                }
            ]
        },
        {
            title: "All Tenants",
            description: "List of all tenants in the system",
            icon: Database,
            content: tenantGroups[""]?.map(t => (
                {
                    title: t.name,
                    description: t.description || "No description available",
                    icon: Database,
                    key: t.id,
                    href: `/tenants/${t.id}`,
                    label: t.name
                }
            )) || [],
        }
    ]
    return (
        <SectionedPane title="Tenants" icon={Database} description="Tenants are all clients in the system" sections={sections} />
    )
}