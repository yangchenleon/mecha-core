"use client";

import { useEffect, useState, useMemo } from "react";
import {
  ColumnDef,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { fetchKits, deleteKit } from "@/lib/api";
import { Kit } from "@/lib/types";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import Link from "next/link";
import Image from "next/image";
import { Plus, Pencil, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";

export default function KitsPage() {
  const [tableData, setTableData] = useState<Kit[]>([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const kits = await fetchKits({
        skip: pagination.pageIndex * pagination.pageSize,
        limit: pagination.pageSize,
      });
      setTableData(kits);
    } catch {
      toast.error("Failed to load kits");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [pagination.pageIndex, pagination.pageSize]);

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure?")) return;
    try {
      await deleteKit(id);
      toast.success("Kit deleted");
      loadData();
    } catch {
      toast.error("Failed to delete kit");
    }
  };

  const columns = useMemo<ColumnDef<Kit>[]>(() => [
    {
      accessorKey: "id",
      header: "ID",
      cell: ({ row }) => <span className="font-mono text-xs">{row.getValue("id")}</span>,
    },
    {
      accessorKey: "image_url",
      header: "Thumbnail",
      cell: ({ row }) => {
        const url = row.getValue("image_url") as string;
        return url ? (
          <div className="relative h-12 w-12 overflow-hidden rounded border bg-muted">
             <Image src={url} alt={row.original.name} fill className="object-cover" />
          </div>
        ) : (
          <div className="h-12 w-12 bg-muted rounded border flex items-center justify-center text-xs text-muted-foreground">No Img</div>
        );
      },
    },
    {
      accessorKey: "name",
      header: "Name",
      cell: ({ row }) => <span className="font-medium">{row.getValue("name")}</span>,
    },
    {
      accessorKey: "manufacturer.name",
      header: "Manufacturer",
    },
    {
      accessorKey: "grade",
      header: "Grade",
    },
    {
      accessorKey: "price",
      header: "Price",
      cell: ({ row }) => {
         const price = row.getValue("price") as number;
         if (!price) return "-";
         return new Intl.NumberFormat("zh-CN", {
            style: "currency",
            currency: "CNY",
         }).format(price);
      }
    },
    {
      id: "actions",
      cell: ({ row }) => {
        const kit = row.original;
        return (
          <div className="flex items-center gap-2">
            <Link href={`/admin/kits/${kit.id}`}>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <Pencil className="h-4 w-4" />
                <span className="sr-only">Edit</span>
              </Button>
            </Link>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-destructive hover:text-destructive"
              onClick={() => handleDelete(kit.id)}
            >
              <Trash2 className="h-4 w-4" />
              <span className="sr-only">Delete</span>
            </Button>
          </div>
        );
      },
    },
  ], [handleDelete]);

  const table = useReactTable({
    data: tableData,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (loading) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Skeleton className="h-8 w-32" />
                <Skeleton className="h-10 w-28" />
            </div>
            <div className="space-y-2">
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
            </div>
        </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold tracking-tight">Kits</h2>
        <Link href="/admin/kits/new">
          <Button>
            <Plus className="mr-2 h-4 w-4" /> Create New Kit
          </Button>
        </Link>
      </div>
      <div className="rounded-md border bg-card">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id}>
                {headerGroup.headers.map((header) => {
                  return (
                    <TableHead key={header.id}>
                      {header.isPlaceholder
                        ? null
                        : flexRender(
                            header.column.columnDef.header,
                            header.getContext()
                          )}
                    </TableHead>
                  );
                })}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows?.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow
                  key={row.id}
                  data-state={row.getIsSelected() && "selected"}
                >
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center"
                >
                  No results.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex items-center justify-end space-x-2 py-4">
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPagination(prev => ({ ...prev, pageIndex: prev.pageIndex - 1 }))}
          disabled={pagination.pageIndex === 0}
        >
          Previous
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setPagination(prev => ({ ...prev, pageIndex: prev.pageIndex + 1 }))}
          disabled={tableData.length < pagination.pageSize}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
