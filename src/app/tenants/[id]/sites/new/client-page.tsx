"use client";

import {useEffect} from "react";
import {useTenantDetailStore} from "@/store/tenant-detail-store";
import {useSiteDetailStore} from "@/store/site-detail-store";
import {Card, CardContent, CardFooter, CardHeader} from "@/components/ui/card";
import BackButton from "@/components/ui/back-button";
import {z} from "zod";

const FormSchema = z.object({
    name: z.string().min(1, "Name is required"),
    description: z.string().max(500, "Description must be less than 500 characters").optional(),
    domain: z.string().min(1, "Domain is required"),
    logo: z.string().url("Logo URL must be a valid URL").optional(),
    favicon: z.string().url("Favicon URL must be a valid URL").optional(),
    themeColor: z.string().optional(),
    customCss: z.string().optional(),
    customJs: z.string().optional(),
});

export default function NewTenantSiteClientPage({tenantId}: { tenantId: number }) {
    const {tenant, isLoading, error, fetchTenant} = useTenantDetailStore();
    const {createSite, isLoading: isCreating, error: createError} = useSiteDetailStore();

    useEffect(() => {
        fetchTenant(tenantId);

        return () => {
            useSiteDetailStore.getState().reset();
            // Cleanup function to reset the store when the component unmounts
            useTenantDetailStore.getState().reset();
        };
    }, [tenantId, fetchTenant]);

    if (isLoading) {
        return <div className="flex justify-center items-center h-full">Loading tenant details...</div>;
    }
    if (error) {
        return <div className="text-red-500">Error: {error}</div>;
    }

    if (!tenant) {
        return <div>No tenant found</div>;
    }
    return (
        <div className="md:w-3/4 sm:w-full lg:w-1/2 mx-auto z-10 items-center justify-center h-full">
            <Card className="mb-6">
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <BackButton path={`/tenants/${tenantId}`} title={`Back to tenant: ${tenant.name}`} />
                        </div>
                        <div className="ml-4 flex-1">
                            <h2 className="text-lg font-semibold">Create New Site for {tenant.name}</h2>
                            <p className="text-sm text-muted-foreground">This page allows you to create a new site for the specified tenant.</p>
                        </div>
                    </div>
                </CardHeader>
                <CardContent>
                    Here you can implement the form or logic to create a new site for the tenant.
                </CardContent>
                <CardFooter>
                    Buttons or actions to create the site can be added here.
                </CardFooter>
            </Card>
        </div>
    );

}