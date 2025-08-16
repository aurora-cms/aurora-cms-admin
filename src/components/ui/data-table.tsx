"use client";

import {ColumnDef, flexRender, getCoreRowModel, useReactTable} from "@tanstack/react-table";
import {Table, TableBody, TableCell, TableHead, TableHeader, TableRow} from "@/components/ui/table";
import {useState} from "react";

export type ContextMenuAction<TData> = {
    label: string;
    icon?: React.ReactNode;
    action: (row: TData) => void;
    disabled?: boolean | ((row: TData) => boolean);
}

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    onRowClick?: (row: TData) => void;
}

export default function DataTable<TData, TValue>({
                                                     columns,
                                                     data,
                                                     onRowClick,
                                                 }: DataTableProps<TData, TValue>) {
    const [activeRow, setActiveRow] = useState<TData | null>(null);


    const table = useReactTable({
        data,
        columns,
        getCoreRowModel: getCoreRowModel(),
    });

    return (
        <div className="rounded-md border border-accent">
            <Table>
                <TableHeader>
                    {table.getHeaderGroups().map((hg) => (
                        <TableRow key={hg.id}>
                            {hg.headers.map((h) => {
                                return (
                                    <TableHead key={h.id}>
                                        {h.isPlaceholder ? null : flexRender(
                                            h.column.columnDef.header,
                                            h.getContext(),
                                        )}
                                    </TableHead>
                                );
                            })}
                        </TableRow>
                    ))}
                </TableHeader>
                <TableBody>
                    {table.getRowModel().rows?.length ? (
                        table.getRowModel().rows.map((r) => (
                            <TableRow
                                key={r.id}
                                data-state={r.getIsSelected() && "selected"}
                                onClick={() => onRowClick&& onRowClick(r.original)}
                                className="cursor-pointer"
                            >
                                {r.getVisibleCells().map((c) => (
                                    <TableCell key={c.id}>
                                        {flexRender(c.column.columnDef.cell, c.getContext())}
                                    </TableCell>
                                ))}
                            </TableRow>
                        ))
                    ) : (
                        <TableRow>
                            <TableCell colSpan={columns.length} className="text-center">
                                No data available
                            </TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>

        </div>
    )
}
