'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  useActivateBranding,
  useDeleteBranding,
  useGetBrandings,
} from '@/data/branding-api';
import { resolveFileUrl } from '@/lib/upload';
import { RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { CheckCircle2, Pencil, Plus, RotateCcw, Search, Trash, X } from 'lucide-react';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';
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
import BrandingFormModal from './branding-modal';

const LogoThumb = ({ src, label }) => (
  <div
    title={label}
    className="flex h-9 w-12 items-center justify-center overflow-hidden rounded border bg-gray-100"
  >
    {src ? (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={label} className="max-h-full max-w-full object-contain p-0.5" />
    ) : (
      <span className="text-[10px] text-gray-400">-</span>
    )}
  </div>
);

// Defined at module level so typing in the search box doesn't remount it.
const BrandingToolbar = ({
  searchQuery,
  onSearchChange,
  onReset,
  onAdd,
  isLoading,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);

  useEffect(() => {
    if (inputValue === searchQuery) return undefined;
    const timer = setTimeout(() => onSearchChange(inputValue), 500);
    return () => clearTimeout(timer);
  }, [inputValue, searchQuery, onSearchChange]);

  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  return (
    <CardHeader>
      <CardHeading>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="absolute start-3 top-1/2 size-4 -translate-y-1/2" />
            <Input
              placeholder="Search branding..."
              noAutoCapitalize
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="w-64 ps-9"
            />
            {inputValue && (
              <Button
                variant="ghost"
                className="absolute end-1.5 top-1/2 h-6 w-6 -translate-y-1/2"
                onClick={() => {
                  setInputValue('');
                  onSearchChange('');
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
            onClick={onReset}
            disabled={!searchQuery && !inputValue}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeading>
      {/* <Button variant="primary" onClick={onAdd} disabled={isLoading}>
        <Plus className="mr-2 h-4 w-4" />
        Add New
      </Button> */}
    </CardHeader>
  );
};

const BrandingList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selected, setSelected] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState(null);

  const { data, isLoading, isError, error } = useGetBrandings({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
  });

  const deleteMutation = useDeleteBranding();
  const activateMutation = useActivateBranding();

  const goToFirstPage = () =>
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    goToFirstPage();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    goToFirstPage();
  };

  const openAdd = () => {
    setSelected(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const openEdit = (item) => {
    setSelected(item);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const closeModal = () => {
    setFormModalOpen(false);
    setSelected(null);
  };

  const tableData = useMemo(() => data?.data || [], [data?.data]);
  const total = data?.pagination?.total || 0;

  const handleDelete = async () => {
    if (!toDelete) return;
    try {
      await deleteMutation.mutateAsync(toDelete._id);
      setDeleteConfirmOpen(false);
      setToDelete(null);
      if (tableData.length === 1 && pagination.pageIndex > 0) {
        setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
      }
    } catch (err) {
      console.error('Failed to delete branding:', err);
    }
  };

  const columns = useMemo(
    () => [
      {
        id: 'index',
        header: '#',
        size: 50,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.index + 1 + pagination.pageIndex * pagination.pageSize}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 180,
        cell: ({ row }) => (
          <span className="line-clamp-2 text-sm font-medium text-mono">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'logos',
        header: 'Logos & Images',
        size: 310,
        cell: ({ row }) => {
          const item = row.original;
          return (
            <div className="flex items-center gap-2">
              <LogoThumb label="Login logo" src={resolveFileUrl(item.loginLogo)} />
              <LogoThumb label="Login background image" src={resolveFileUrl(item.loginBgImage)} />
              <LogoThumb label="Sidebar logo" src={resolveFileUrl(item.sidebarLogo)} />
              <LogoThumb label="Small sidebar logo" src={resolveFileUrl(item.smallSidebarLogo)} />
              <LogoThumb label="Favicon" src={resolveFileUrl(item.favicon)} />
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-9 w-60" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'colors',
        header: 'Colors',
        size: 200,
        cell: ({ row }) => (
          <div className="flex items-center gap-4 text-xs font-mono uppercase">
            {[
              ['BG', row.original.sidebarBgColor],
              ['Text', row.original.sidebarTextColor],
            ].map(([label, hex]) => (
              <span key={label} className="flex items-center gap-1.5">
                <span
                  className="inline-block size-4 rounded border"
                  style={{ backgroundColor: hex }}
                />
                {hex}
              </span>
            ))}
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'isActive',
        header: 'Status',
        size: 90,
        cell: ({ row }) =>
          row.original.isActive ? (
            <span className="text-sm font-medium text-green-600">Active</span>
          ) : (
            <span className="text-sm font-medium text-red-600">Inactive</span>
          ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 150,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            {!row.original.isActive && (
              <Button
                size="sm"
                variant="outline"
                title="Set active"
                onClick={() => activateMutation.mutate(row.original)}
                disabled={activateMutation.isPending}
                className="h-8 w-8 p-0 text-green-600 hover:text-green-600"
              >
                <CheckCircle2 className="h-4 w-4" />
              </Button>
            )}
            <Button
              size="sm"
              variant="outline"
              onClick={() => openEdit(row.original)}
              className="h-8 w-8 p-0"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setToDelete(row.original);
                setDeleteConfirmOpen(true);
              }}
              className="h-8 w-8 p-0 text-destructive hover:text-destructive"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-28" /> },
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [pagination.pageIndex, pagination.pageSize, activateMutation.isPending],
  );

  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: Math.ceil(total / pagination.pageSize),
    getRowId: (row, index) => row._id?.toString() ?? String(index),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>Error loading branding</AlertTitle>
        <AlertDescription>
          {error?.response?.data?.message ||
            error?.message ||
            'Something went wrong'}
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <DataGrid
        table={table}
        recordCount={total}
        isLoading={isLoading}
        tableLayout={{ cellBorder: true }}
      >
        <Card>
          <BrandingToolbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            onReset={handleResetFilters}
            onAdd={openAdd}
            isLoading={isLoading}
          />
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

      <BrandingFormModal
        open={formModalOpen}
        onClose={closeModal}
        branding={selected}
        mode={formModalMode}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDelete}
        title="Delete Branding"
        description={`Are you sure you want to delete "${toDelete?.name ?? ''}"?${
          toDelete?.isActive
            ? ' It is the active branding - the panel will fall back to default colors and logos.'
            : ''
        }`}
        confirmText="Yes, Delete"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default BrandingList;
