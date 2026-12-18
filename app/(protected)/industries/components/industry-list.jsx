'use client';

import { useEffect, useMemo, useState } from 'react';
import { useDeleteIndustry, useGetIndustries } from '@/data/industry-api';
import { resolveFileUrl } from '@/lib/upload';
import { RiErrorWarningFill } from '@remixicon/react';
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
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';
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
import IndustryFormModal from './industry-modal';

const STATUS_OPTIONS = ['active', 'inactive'];

// Defined at module level so it is NOT re-created on every parent render
// (re-creating it remounted the input and stole focus while typing).
const IndustryToolbar = ({
  searchQuery,
  onSearchChange,
  selectedStatuses,
  onStatusChange,
  onReset,
  onAdd,
  canCreate,
  isLoading,
}) => {
  const [inputValue, setInputValue] = useState(searchQuery);

  // debounce typing -> committed search query
  useEffect(() => {
    if (inputValue === searchQuery) return undefined;
    const timer = setTimeout(() => onSearchChange(inputValue), 500);
    return () => clearTimeout(timer);
  }, [inputValue, searchQuery, onSearchChange]);

  // keep the input in sync when the query is changed from outside (reset)
  useEffect(() => {
    setInputValue(searchQuery);
  }, [searchQuery]);

  return (
    <CardHeader>
      <CardHeading>
        <div className="flex items-center gap-2.5">
          <div className="relative">
            <Search className="size-4 absolute start-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search industries..."
              noAutoCapitalize
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="ps-9 w-64"
            />
            {inputValue && (
              <Button
                variant="ghost"
                className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                onClick={() => {
                  setInputValue('');
                  onSearchChange('');
                }}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>

          <Popover>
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
                <div className="text-xs font-medium text-muted-foreground">
                  Status Filter
                </div>
                {STATUS_OPTIONS.map((status) => (
                  <div key={status} className="flex items-center gap-2">
                    <Checkbox
                      id={`industry-status-${status}`}
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={(checked) =>
                        onStatusChange(checked === true, status)
                      }
                    />
                    <Label
                      htmlFor={`industry-status-${status}`}
                      className="capitalize"
                    >
                      {status}
                    </Label>
                  </div>
                ))}
              </div>
            </PopoverContent>
          </Popover>

          <Button
            variant="outline"
            size="sm"
            className="h-8 px-3"
            onClick={onReset}
            disabled={!searchQuery && !inputValue && selectedStatuses.length === 0}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeading>

      {canCreate && (
        <Button variant="primary" onClick={onAdd} disabled={isLoading}>
          <Plus className="mr-2 h-4 w-4" />
          Add New
        </Button>
      )}
    </CardHeader>
  );
};

const IndustryList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedIndustry, setSelectedIndustry] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [industryToDelete, setIndustryToDelete] = useState(null);

  const { data, isLoading, isError, error } = useGetIndustries({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-websitemanagement-industries');
  const canUpdate = hasPermission('update-websitemanagement-industries');
  const canDelete = hasPermission('delete-websitemanagement-industries');

  const deleteMutation = useDeleteIndustry();

  const goToFirstPage = () =>
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    goToFirstPage();
  };

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked
        ? prev.includes(value)
          ? prev
          : [...prev, value]
        : prev.filter((v) => v !== value),
    );
    goToFirstPage();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    goToFirstPage();
  };

  const handleOpenAddModal = () => {
    setSelectedIndustry(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (industry) => {
    setSelectedIndustry(industry);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedIndustry(null);
  };

  const handleOpenDeleteConfirm = (industry) => {
    setIndustryToDelete(industry);
    setDeleteConfirmOpen(true);
  };

  const tableData = useMemo(() => data?.data || [], [data?.data]);
  const total = data?.pagination?.total || 0;

  const handleDeleteIndustry = async () => {
    if (!industryToDelete) return;
    try {
      await deleteMutation.mutateAsync(industryToDelete._id);
      setDeleteConfirmOpen(false);
      setIndustryToDelete(null);
      // deleted the last row of a later page -> step back one page
      if (tableData.length === 1 && pagination.pageIndex > 0) {
        setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
      }
    } catch (err) {
      console.error('Failed to delete industry:', err);
    }
  };

  const columns = useMemo(() => {
    const baseColumns = [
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
        id: 'image',
        accessorKey: 'image',
        header: 'Image',
        size: 65,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={resolveFileUrl(row.original.image) || undefined}
              alt={row.original.imageAlt || row.original.name}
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
        accessorKey: 'sequence',
        header: 'Sequence',
        size: 100,
        cell: ({ row }) => (
          <span className="text-sm font-medium">{row.original.sequence}</span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-12" /> },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 80,
        cell: ({ row }) => {
          const isActive =
            row.original.status === true || row.original.status === 'active';
          return (
            <span
              className={`text-sm font-medium ${
                isActive ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {isActive ? 'Active' : 'Inactive'}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
          cellClassName: 'border-r',
        },
      },
    ];

    if (canUpdate || canDelete) {
      baseColumns.push({
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            {canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {canDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenDeleteConfirm(row.original)}
                className="h-8 w-8 p-0 text-destructive hover:text-destructive"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-20" /> },
      });
    }

    return baseColumns;
  }, [pagination.pageIndex, pagination.pageSize, canUpdate, canDelete]);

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
        <AlertTitle>Error loading industries</AlertTitle>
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
          <IndustryToolbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            selectedStatuses={selectedStatuses}
            onStatusChange={handleStatusChange}
            onReset={handleResetFilters}
            onAdd={handleOpenAddModal}
            canCreate={canCreate}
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

      <IndustryFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        industry={selectedIndustry}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteIndustry}
        title="Delete Industry"
        description={`Are you sure you want to delete "${industryToDelete?.name ?? ''}"?`}
        confirmText="Yes, Delete"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default IndustryList;