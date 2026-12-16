'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeletePartneship, useGetPartneship } from '@/data/partnership-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Filter,
  Image,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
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
import PartnershipFormModal from './partnership-modal';

const PartnershipList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-websitemanagement-partnerships');
  const canDelete = permissions.includes(
    'delete-websitemanagement-partnerships',
  );

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading } = useGetPartneship({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const deleteMutation = useDeletePartneship();

  const baseURL =
    process.env.NEXT_PUBLIC_API_URL?.replace('/admin', '') ||
    'http://localhost:8000';

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedCategory(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (category) => {
    setSelectedCategory(category);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedCategory(null);
  };

  const handleOpenDeleteConfirm = (category) => {
    setCategoryToDelete(category);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteCategory = async () => {
    if (!categoryToDelete) return;
    try {
      await deleteMutation.mutateAsync(categoryToDelete._id);
      setDeleteConfirmOpen(false);
      setCategoryToDelete(null);
    } catch (error) {
      console.error('Failed to delete category:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // const handleStatusChange = (checked, value) => {
  //   setSelectedStatuses((prev) =>
  //     checked ? [...prev, value] : prev.filter((v) => v !== value),
  //   );
  //   setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  // };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes(
      'update-websitemanagement-partnerships',
    );
    const _canDelete = permissions.includes(
      'delete-websitemanagement-partnerships',
    );
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        header: '#',
        size: 40,
        cell: ({ row, table }) => (
          <span className="text-sm font-medium text-mono">
            {table.getSortedRowModel().rows.indexOf(row) +
              1 +
              pagination.pageIndex * pagination.pageSize}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'image',
        accessorKey: 'image',
        header: 'Image',
        size: 65,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={
                row.original.image?.startsWith('http')
                  ? row.original.image
                  : `${baseURL}/${row.original.image}`
              }
              alt={row.original.name}
              className="rounded-lg"
            />
            <AvatarFallback className="bg-gray-100 rounded-lg">
              <Image className="h-5 w-5 text-gray-400" />
            </AvatarFallback>
          </Avatar>
        ),
        meta: { skeleton: <Skeleton className="h-10 w-10 rounded-lg" /> },
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 200,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'type',
        header: 'Type',
        size: 100,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono capitalize">
            {row.original.type}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'sequence',
        header: 'Sequence',
        size: 80,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.sequence}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-12" />,
          cellClassName: 'border-r',
        },
      },
      // {
      //   accessorKey: 'status',
      //   header: 'Status',
      //   size: 80,
      //   cell: ({ row }) => (
      //     <span
      //       className={`text-sm font-medium ${
      //         row.original.status ? 'text-green-500' : 'text-red-500'
      //       }`}
      //     >
      //       {row.original.status ? 'Active' : 'Inactive'}
      //     </span>
      //   ),
      //   meta: { skeleton: <Skeleton className="h-4 w-16" />, cellClassName: 'border-r' },
      // },
    ];

    if (_showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex space-x-2">
            {_canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
                title="Edit Partnership"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {_canDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenDeleteConfirm(row.original)}
                className="h-8 w-8 p-0"
                title="Delete Partnership"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-20" /> },
      });
    }

    return base;
  }, [permissions, pagination.pageIndex, pagination.pageSize]);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: data?.data || [],
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => row._id,
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  // ── Toolbar ───────────────────────────────────────────────
  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery);
    const inputRef = useRef(null);

    useEffect(() => {
      const timer = setTimeout(() => {
        if (inputValue !== searchQuery) {
          setSearchQuery(inputValue);
          setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }
      }, 500);
      return () => clearTimeout(timer);
    }, [inputValue, searchQuery]);

    useEffect(() => {
      if (inputRef.current) inputRef.current.focus();
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Partnerships..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
                noAutoCapitalize
              />
              {inputValue && (
                <Button
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setSearchQuery('');
                    setInputValue('');
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Status
                  {selectedStatuses.length > 0 && (
                    <Badge className="ml-2" variant="secondary">
                      {selectedStatuses.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-3" align="start">
                <div className="space-y-3">
                  <div className="text-xs font-medium">Status Filter</div>
                  {['active', 'inactive'].map((status) => (
                    <div key={status} className="flex items-center gap-2">
                      <Checkbox
                        id={`status-${status}`}
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={(checked) =>
                          handleStatusChange(checked, status)
                        }
                      />
                      <Label htmlFor={`status-${status}`} className="capitalize">
                        {status}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover> */}

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={!searchQuery && selectedStatuses.length === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {canAdd && (
          <Button
            variant="primary"
            onClick={handleOpenAddModal}
            disabled={isLoading}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New
          </Button>
        )}
      </CardHeader>
    );
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      <DataGrid
        table={table}
        recordCount={data?.pagination?.total || 0}
        isLoading={isLoading}
        tableLayout={{ cellBorder: true }}
      >
        <Card>
          <DataGridToolbar />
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

      <PartnershipFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        category={selectedCategory}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteCategory}
        title="Delete Partnership"
        description={`Are you sure you want to delete "${categoryToDelete?.name}"?`}
        confirmText="Yes Delete!"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default PartnershipList;
