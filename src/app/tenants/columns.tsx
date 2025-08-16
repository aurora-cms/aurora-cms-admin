"use client";

import { ColumnDef} from "@tanstack/react-table";
import {AlertCircle, CheckCircle, EditIcon, TrashIcon, ViewIcon} from "lucide-react";
import {Button} from "@/components/ui/button";

export type Tenant = {
    id: string;
    name: string;
    created_at: Date;
    updated_at: Date;
    status: "active" | "inactive";
};

export const columns: ColumnDef<Tenant>[] = [
    {
        accessorKey: 'id',
        header: 'ID',
    },
    {
        accessorKey: 'name',
        header: 'Name',
    },
    {
        accessorKey: 'created_at',
        header: 'Created At',
        cell: ({ getValue }) => {
            const date = new Date(getValue() as string);
            return date.toLocaleDateString('nl-NL', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
            });
        },
    },
    {
        accessorKey: 'updated_at',
        header: 'Updated At',
        cell: ({ getValue }) => {
            const date = new Date(getValue() as string);
            return date.toLocaleDateString('nl-NL', {
                year: 'numeric',
                month: '2-digit',
                day: '2-digit',
                hour: '2-digit',
                minute: '2-digit',
            });
        },
    },
    {
        accessorKey: 'status',
        header: 'Status',
        cell: ({ getValue }) => {
            const status = getValue() as string;
            return status.toUpperCase() === "ACTIVE" ? <CheckCircle className="text-green-500" /> : <AlertCircle className="text-red-500" />;
        }
    },
    {
        id: 'actions',
        header: 'Actions',
        cell: ({ row }) => (
            <div className="flex items-center space-x-2">
                <Button
                    onClick={() => console.log('View', row.original)}
                    className="rounded-full bg-accent hover:cursor-pointer p-1.5 text-white transition-colors"
                >
                    <ViewIcon />
                </Button>
                <Button
                    onClick={() => console.log('Edit', row.original)}
                    className="bg-yellow-500 hover:cursor-pointer p-1.5 text-white rounded-full transition-colors"
                >
                    <EditIcon />
                </Button>
                <Button
                    onClick={() => console.log('Delete', row.original)}
                    disabled={row.original.status === "active"}
                    title={row.original.status === "active" ? "Cannot delete active tenant" :  `Delete tenant: ${row.original.name}`}
                    className="bg-red-500 p-1.5 text-white rounded-full transition-colors disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
                >
                    <TrashIcon />
                </Button>
            </div>
        ),
    },
];