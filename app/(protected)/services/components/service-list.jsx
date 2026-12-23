'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeleteService, useGetServices } from '@/data/service-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Filter,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { resolveFileUrl } from '@/lib/upload';
import { usePermission } from '@/hooks/use-permission';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import { DataGridTable } from '@/components/ui/data-grid-table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';

export default function ServiceListTable() {
  const router = useRouter();
  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-websitemanagement-services');
  const canEdit = hasPermission('update-websitemanagement-services');
  const canDelete = hasPermission('delete-websitemanagement-services');

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked
        ? prev.includes(value)
          ? prev
          : [...prev, value]
        : prev.filter((v) => v !== value),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  useEffect(() => {
    const t = setTimeout(() => {
      setSearchQuery(searchInput.trim());
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const { data, isLoading } = useGetServices({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const deleteMutation = useDeleteService();
  const rows = useMemo(() => data?.data || [], [data]);
  const totalCount = data?.pagination?.total || 0;

  const columns = useMemo(
    () => [
      {
        id: 'srNo',
        header: '#',
        size: 60,
        cell: ({ row }) =>
          pagination.pageIndex * pagination.pageSize + row.index + 1,
        meta: {
          skeleton: <Skeleton className="h-4 w-6" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'image',
        accessorKey: 'image',
        header: 'Image',
        size: 70,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={resolveFileUrl(row.original.coverImage) || undefined}
              alt={row.original.coverImageAlt || row.original.name}
              className="rounded-lg"
            />
            <AvatarFallback className="bg-gray-100 rounded-lg">
              <ImageIcon className="h-5 w-5 text-gray-400" />
            </AvatarFallback>
          </Avatar>
        ),
        meta: {
          skeleton: <Skeleton className="h-10 w-10 rounded-lg" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'title',
        header: 'Service',
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center gap-3">
              <div className="min-w-0">
                <div className="font-medium truncate max-w-[260px]">
                  {item.title}
                </div>
              </div>
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'category',
        header: 'Category',
        cell: ({ row }) => (
          <div className="text-sm">
            <div>{row.original.serviceCategoryId?.name || '-'}</div>
            {row.original.serviceSubcategoryId?.name ? (
              <div className="text-xs text-muted-foreground">
                {row.original.serviceSubcategoryId.name}
              </div>
            ) : null}
          </div>
        ),
        meta: {
          skeleton: (
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-28" />
              <Skeleton className="h-3 w-20" />
            </div>
          ),
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 110,
        cell: ({ row }) =>
          row.original.status ? (
            <Badge variant="success" appearance="ghost">
              Active
            </Badge>
          ) : (
            <Badge variant="destructive" appearance="ghost">
              Inactive
            </Badge>
          ),
        meta: {
          skeleton: <Skeleton className="h-6 w-16 rounded-full" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 110,
        cell: ({ row }) => (
          <div className="flex items-center gap-1.5">
            {canEdit && (
              <Button
                variant="outline"
                size="sm"
                mode="icon"
                onClick={() =>
                  router.push(`/services/edit/${row.original._id}`)
                }
                title="Edit"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {canDelete && (
              <Button
                variant="outline"
                size="sm"
                mode="icon"
                className="text-destructive hover:text-destructive"
                onClick={() => setDeleteTarget(row.original)}
                title="Delete"
              >
                <Trash className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        ),
        meta: {
          skeleton: (
            <div className="flex items-center gap-1.5">
              <Skeleton className="h-7 w-7 rounded-md" />
              <Skeleton className="h-7 w-7 rounded-md" />
            </div>
          ),
        },
      },
    ],
    [pagination, canEdit, canDelete, router],
  );

  const table = useReactTable({
    data: rows,
    columns,
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    state: { pagination },
    onPaginationChange: setPagination,
    manualPagination: true,
    getCoreRowModel: getCoreRowModel(),
  });

  const handleConfirmDelete = async () => {
    if (!deleteTarget?._id) return;
    await deleteMutation.mutateAsync(deleteTarget._id);
    setDeleteTarget(null);
  };

  // keep the input in sync when the query is changed from outside (reset)
  useEffect(() => {
    setSearchInput(searchQuery);
  }, [searchQuery]);

  return (
    <>
      <DataGrid
        table={table}
        recordCount={totalCount}
        isLoading={isLoading}
        tableLayout={{
          cellBorder: true,
          rowBorder: true,
          headerBackground: true,
        }}
      >
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-3 py-4">
            <CardHeading className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search services..."
                  className="pl-9 pr-8 h-9"
                />
                {searchInput.length > 0 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="absolute right-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                    onClick={() => {
                      setSearchInput('');
                      setSearchQuery('');
                      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                    }}
                    title="Clear search"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <Filter className="mr-2 h-4 w-4" />
                    Status
                    {selectedStatuses.length > 0 && (
                      <Badge size="sm" className="ml-2">
                        {selectedStatuses.length}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-40 p-3" align="start">
                  <div className="space-y-3">
                    <div className="text-xs font-medium text-muted-foreground">
                      Status Filters
                    </div>
                    {[
                      { value: 'true', label: 'Active' },
                      { value: 'false', label: 'Inactive' },
                    ].map((status) => (
                      <div
                        key={status.value}
                        className="flex items-center gap-2.5"
                      >
                        <Checkbox
                          id={`service-status-${status.value}`}
                          checked={selectedStatuses.includes(status.value)}
                          onCheckedChange={(checked) =>
                            handleStatusChange(checked === true, status.value)
                          }
                        />
                        <Label
                          htmlFor={`service-status-${status.value}`}
                          className="grow font-normal cursor-pointer"
                        >
                          {status.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setSelectedStatuses([]);
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                disabled={!searchInput && selectedStatuses.length === 0}
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </CardHeading>

            {canCreate && (
              <Link href="/services/add">
                <Button variant="primary" disabled={isLoading}>
                  <Plus className="mr-2 h-4 w-4" />
                  Add New
                </Button>
              </Link>
            )}
          </CardHeader>

          <CardTable>
            <ScrollArea>
              <DataGridTable />
              <ScrollBar orientation="horizontal" />
            </ScrollArea>
          </CardTable>

          <CardFooter>
            <DataGridPagination />
          </CardFooter>
        </Card>
      </DataGrid>

      <ConfirmDismissDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open) setDeleteTarget(null);
        }}
        onConfirm={handleConfirmDelete}
        title="Delete Service?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ''}"? Linked service FAQs will also be removed.`}
        confirmText="Delete"
      />
    </>
  );
}
