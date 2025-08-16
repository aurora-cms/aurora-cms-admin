"use client";

import React, {useEffect, useState} from "react";
import BasePage from "@/components/page/base-page";
import {columns, Tenant} from "@/app/tenants/columns";
import DataTable from "@/components/ui/data-table";
import {toast} from "sonner";
import {Plus} from "lucide-react";
import {useRouter} from "next/navigation";
import {Card, CardContent, CardHeader} from "@/components/ui/card";


export default function TenantsPage() {
    const router = useRouter();
    const [data, setData] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchTenants = async () => {
        console.log("Fetching tenants...");
        setLoading(true);
        try {
            const response = await fetch('http://localhost:8080/api/v1/tenants', {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                },
            });
            if (!response.ok) {
                const errorData = await response.json();
                console.error("Error fetching tenants:", response.status, errorData);
                toast.error(`Error fetching tenants: ${response.statusText}`, {});
                setData([]);
            } else {
                console.log("Tenants fetched successfully");
                const responseData = await response.json();
                setData(responseData.data.items || []);
            }
        } catch (error) {
            console.error("Error fetching tenants:", error);
            toast.error(`Error fetching tenants: ${error instanceof Error ? error.message : "Unknown error"}`, {});
            setData([]);
        } finally {
            console.log("Tenant fetching process completed");
            setLoading(false);
        }
    };

    // Fetch tenants on component mount
    useEffect(() => {
        fetchTenants();
    }, []);

    return (
        <BasePage>
            <div className="md:w-3/4 sm:w-full lg:w-1/2 mx-auto z-10 items-center justify-center h-full">
                <Card>
                    <CardHeader>
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-lg font-semibold">Tenants</h2>
                                <p className="text-sm text-muted-foreground">Manage your tenants here</p>
                            </div>
                            <button
                                onClick={() => router.push('/tenants/new')}
                                className="flex items-center gap-2 bg-primary text-primary-foreground hover:bg-primary/90 px-4 py-2 rounded-md"
                            >
                                <Plus className="h-4 w-4"/>
                                New Tenant
                            </button>
                        </div>
                    </CardHeader>
                    <CardContent>
                        <div className="flex justify-between items-center mb-4">

                        </div>
                        {loading ? (
                            <div className="text-center p-4">Loading tenants...</div>
                        ) : (
                            <DataTable
                                columns={columns}
                                data={data}
                                onRowClick={(row) => {console.log(row);  router.push(`/tenants/${row.id}`)}}
                            />
                        )}
                    </CardContent>
                </Card>
            </div>
        </BasePage>
    )
}
