'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteGalleryCategory,
  useGetGalleryCategories,
} from '@/data/gallerycategory-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Pencil, Plus, RotateCcw, Search, Trash, X } from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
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
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import GalleryCategoryFormModal from './gallerycategory-modal';

const GalleryCategoryList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes(
    'add-websitemanagement-gallerycategories',
  );
  const canDelete = permissions.includes(
    'delete-websitemanagement-gallerycategories',
  );

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading } = useGetGalleryCategories({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
  });

  const deleteMutation = useDeleteGalleryCategory();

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
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete category:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes(
      'update-websitemanagement-gallerycategories',
    );
    const _canDelete = permissions.includes(
      'delete-websitemanagement-gallerycategories',
    );
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        header: '#',
        size: 40,
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.getState().pagination;
          return (
            <span className="text-sm font-medium text-mono">
              {pageIndex * pageSize + row.index + 1}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
          cellClassName: 'border-r',
        },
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
                title="Edit Category"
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
                title="Delete Category"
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
    data: data?.galleryCategories || [],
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
                placeholder="Search Gallery Categories..."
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

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={!searchQuery}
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

      <GalleryCategoryFormModal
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
        title="Delete Gallery Category"
        description={`Are you sure you want to delete "${categoryToDelete?.name}"?`}
        confirmText="Yes Delete!"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default GalleryCategoryList;
