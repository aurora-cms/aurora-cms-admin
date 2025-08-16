"use client";

import SectionedPane from "@/components/ui/sectioned-pane";
import {Cog, Globe} from "lucide-react";
import {useEffect, useState} from "react";

type Site = {
    id: number;
    name: string;
    description: string;
    tenantId: number;
    tenantName: string;
}

export default function SitesPane() {
    const [sites, setSites] = useState<Site[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const siteGroups: Record<string, Site[]> = {
        "": sites // Default group (no group)
    };

    useEffect(() => {
        const fetchSites = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch('http://localhost:8080/api/v1/sites', {
                    method: 'GET',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                });

                if (!response.ok) {
                    throw new Error(`Error fetching sites: ${response.statusText}`);
                }

                const responseData = await response.json();
                setSites(responseData.sites || []);
            } catch (error) {
                console.error("Error fetching sites:", error);
                setError(error instanceof Error ? error.message : "Unknown error");
            } finally {
                setLoading(false);
            }
        };

        fetchSites();
    }, []);

    const sections = [
        {
            title: "Management",
            description: "Manage sites and their settings",
            icon: Cog,
            content: [
                {
                    title: "All Sites",
                    description: "Overview of all sites available to you",
                    icon: Globe,
                    key: "all-sites",
                    href: "/sites",
                    label: "All Sites"
                },
                {
                    title: "Create Site",
                    description: "Create a new site",
                    icon: Globe,
                    key: "create-site",
                    href: "/sites/create",
                    label: "Create Site"
                }
            ]
        },
        {
            title: "All Sites",
            description: "Overview of all sites available to you",
            icon: Globe,
            content: siteGroups[""].map(s => (
                {
                    title: s.name,
                    description: s.description,
                    icon: Globe,
                    key: s.id,
                    href: `/sites/${s.id}`,
                    label: s.name
                }
            ))|| [],
        }
    ]
    if (loading) {
        return <div className="p-4">Loading sites...</div>;
    }

    if (error) {
        return <div className="p-4 text-red-500">Error: {error}</div>;
    }

    return (
        <SectionedPane title="Sites" description="Here is an overview of all site available to you" icon={Globe}
                       sections={sections}/>
    )
}