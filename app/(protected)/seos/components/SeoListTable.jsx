'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeleteSeo, useGetSeos } from '@/data/seo-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Pencil, Plus, RotateCcw, Search, Trash, X } from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
} from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import { DataGridTable } from '@/components/ui/data-grid-table';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';

const TYPE_LABELS = {
  static: 'Static',
  blog: 'Blog',
  service: 'Service',
  casestudy: 'Case Study',
  team: 'Team Member',
};

export default function SeoListTable() {
  const router = useRouter();
  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-seomanagement-seos');
  const canEdit = hasPermission('update-seomanagement-seos');
  const canDelete = hasPermission('delete-seomanagement-seos');

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    const t = setTimeout(() => {
      const trimmed = searchInput.trim();
      if (trimmed !== searchQuery) {
        setSearchQuery(trimmed);
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      }
    }, 400);
    return () => clearTimeout(t);
  }, [searchInput, searchQuery]);

  const { data, isLoading } = useGetSeos({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    typeFilter,
  });

  const deleteMutation = useDeleteSeo();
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
        accessorKey: 'title',
        header: 'Title',
        cell: ({ row }) => (
            <div className="font-medium truncate max-w-[240px]">
              {row.original.title}
            </div>
        ),
        meta: {
          skeleton: (
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-36" />
              <Skeleton className="h-3 w-24" />
            </div>
          ),
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'type',
        header: 'Type & Target Item',
        cell: ({ row }) => (
          <div className="min-w-0 space-y-1">
            <div>
              <Badge variant="outline">
                {TYPE_LABELS[row.original.type] || row.original.type}
              </Badge>
            </div>
            <div className="text-sm text-muted-foreground truncate max-w-[220px]">
              {row.original.fieldName || '-'}
            </div>
          </div>
        ),
        meta: {
          skeleton: (
            <div className="space-y-1.5">
              <Skeleton className="h-5 w-16 rounded-full" />
              <Skeleton className="h-4 w-32" />
            </div>
          ),
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'metaTitle',
        header: 'Meta Title',
        cell: ({ row }) => (
          <div className="text-sm truncate max-w-[220px]">
            {row.original.metaTitle || '-'}
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 100,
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
                onClick={() => router.push(`/seos/${row.original._id}/edit`)}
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
            <CardHeading className="flex items-center gap-2 flex-wrap">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search SEO..."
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

              <Select
                value={typeFilter || 'all'}
                onValueChange={(val) => {
                  setTypeFilter(val === 'all' ? '' : val);
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
              >
                <SelectTrigger className="w-36 h-9">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="static">Static</SelectItem>
                  <SelectItem value="blog">Blog</SelectItem>
                  <SelectItem value="service">Service</SelectItem>
                  <SelectItem value="casestudy">Case Study</SelectItem>
                  <SelectItem value="team">Team Member</SelectItem>
                </SelectContent>
              </Select>

              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setTypeFilter('');
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                disabled={!searchInput && !typeFilter}
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </CardHeading>

            {canCreate && (
              <Link href="/seos/add">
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
        title="Delete SEO?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ''}"?`}
        confirmText="Delete"
      />
    </>
  );
}
