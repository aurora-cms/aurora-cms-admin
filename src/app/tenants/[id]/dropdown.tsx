"use client";

import {Button} from "@/components/ui/button";
import {DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger} from "@/components/ui/dropdown-menu";
import {EllipsisIcon} from "lucide-react";
import TaskLink from "@/components/ui/task-link";
import {TenantDto} from "@/lib/dto/tenant";
import {toast} from "sonner";
import { useTenantDetailStore } from "@/store/tenant-detail-store";
import {useRouter} from "next/navigation";

export default function Dropdown({tenant, active}: { tenant: TenantDto, active: boolean }) {
    const { deactivateTenant, activateTenant, deleteTenant } = useTenantDetailStore();
    const router = useRouter();

    const handleDeactivate = async () => {
        try {
            const success = await deactivateTenant();

            if (success) {
                console.log("Tenant deactivated successfully");
                toast.success("Tenant deactivated successfully", {});
            } else {
                throw new Error("Failed to deactivate tenant");
            }
        } catch (error) {
            console.error("Error deactivating tenant:", error);
            toast.error(`Error deactivating tenant: ${error instanceof Error ? error.message : "Unknown error"}`, {});
        }
    }
    const handleActivate = async () => {
        try {
            const success = await activateTenant();

            if (success) {
                console.log("Tenant activated successfully");
                toast.success("Tenant activated successfully", {});
            } else {
                throw new Error("Failed to activate tenant");
            }
        } catch (error) {
            console.error("Error activating tenant:", error);
            toast.error(`Error activating tenant: ${error instanceof Error ? error.message : "Unknown error"}`, {});
        }
    }

    const handleDelete = async () => {
        try {
            const success = await deleteTenant();

            if (success) {
                console.log("Tenant deleted successfully");
                toast.success("Tenant deleted successfully", {});
                // Redirect to tenants list page could be added here
                router.push("/");
            } else {
                throw new Error("Failed to delete tenant");
            }
        } catch (error) {
            console.error("Error deleting tenant:", error);
            toast.error(`Error deleting tenant: ${error instanceof Error ? error.message : "Unknown error"}`, {});
        }
    }

    return (
        <div className="flex items-center space-x-2">
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" size="icon" className=" hover:cursor-pointer rounded-full outline-1">
                        <EllipsisIcon/>
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <TaskLink path={`/tenants/${tenant.id}/edit`} title={`Edit Tenant #${tenant.id}`}>
                        <DropdownMenuItem>Edit Tenant</DropdownMenuItem>
                    </TaskLink>

                    {!active && (!tenant.sites || (tenant.sites && tenant.sites.length === 0)) ? (
                        <>
                        <DropdownMenuItem onClick={async () => { await handleActivate();}}>Activate Tenant</DropdownMenuItem>
                        <DropdownMenuItem onClick={async () => { await handleDelete();}}>Delete Tenant</DropdownMenuItem>
                        </>
                    ) : (
                        <DropdownMenuItem onClick={async () => { await handleDeactivate();}}>Deactivate Tenant</DropdownMenuItem>
                    )}

                    <TaskLink path={`/tenants/${tenant.id}/logs`} title={`Logs for Tenant #${tenant.id}`}>
                        <DropdownMenuItem>View Logs</DropdownMenuItem>
                    </TaskLink>
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}
