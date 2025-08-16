'use client';

import { useEffect } from 'react';
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import Dropdown from "@/app/tenants/[id]/dropdown";
import { PlusIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import BackButton from "@/components/ui/back-button";
import TaskLink from "@/components/ui/task-link";
import { useTenantDetailStore } from '@/store/tenant-detail-store';

export default function TenantDetailClient({ id }: { id: number }) {
  const { tenant, isLoading, error, fetchTenant } = useTenantDetailStore();

  useEffect(() => {
    fetchTenant(id);

    // Cleanup function to reset the store when component unmounts
    return () => {
      useTenantDetailStore.getState().reset();
    };
  }, [id, fetchTenant]);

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
              <BackButton path="/tenants" title="All Tenants" />
            </div>
            <div className="ml-4 flex-1">
              <h2 className="text-lg font-semibold">Tenant Detail</h2>
              <p className="text-sm text-muted-foreground">This is the detail page for a specific tenant.</p>
            </div>
            <div className="flex items-center space-x-2">
              <Dropdown active={tenant.status === "active"} tenant={tenant} />
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center">
            <div className="text-left w-1/2 sm:w-full">
              <p className="text-lg font-semibold">{tenant.name}</p>
              <p className="text-sm text-muted-foreground">Tenant ID: {tenant.id}</p>
              <p className="text-sm text-muted-foreground">Status: {tenant.status}</p>
            </div>
            <div className="mt-4 w-1/2 sm:w-full">
              <p className="text-sm text-muted-foreground">{tenant.description}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div className="flex-1">
              <h2 className="text-lg font-semibold">Tenant Sites</h2>
              <p className="text-sm text-muted-foreground">List of sites associated with this tenant.</p>
            </div>
            <div>
              <TaskLink path={`/tenants/${id}/sites/new`} title={`New Site for ${tenant.name}`} className="mr-2" openInNewTask={true}>
                <Button variant="outline" size="icon" className="hover:cursor-pointer rounded-full outline-1" title="Add Site">
                  <PlusIcon />
                </Button>
              </TaskLink>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {tenant.sites && tenant.sites.length > 0 ? (
            <ul className="list-disc pl-5">
              {tenant.sites.map((site: any) => (
                <li key={site.id} className="text-sm text-muted-foreground">
                  {site.name} - {site.status}
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-muted-foreground">No sites associated with this tenant.</p>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
