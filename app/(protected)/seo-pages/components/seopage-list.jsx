'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteSeoPage, useGetSeoPages } from '@/data/seopage-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Eye,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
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
import SeoPageFormModal from './seopageformmodal';

const SeoPageList = () => {
  // State management for pagination
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });

  // State for search functionality
  const [searchQuery, setSearchQuery] = useState('');

  // State for status filtering
  const [selectedStatuses, setSelectedStatuses] = useState([]);

  // State for modal visibility
  const [seoPageModalOpen, setSeoPageModalOpen] = useState(false);
  const [seoPageModalMode, setSeoPageModalMode] = useState('add');
  const [selectedSeoPage, setSelectedSeoPage] = useState(null);
  // Delete confirmation states
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [seoPageToDelete, setSeoPageToDelete] = useState(null);

  // API hooks for data fetching and mutations
  const { data, isLoading } = useGetSeoPages({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const deleteSeoPageMutation = useDeleteSeoPage();

  // Handle opening the add SEO page modal

  // Handle closing the SEO page modal
  const handleCloseSeoPageModal = () => {
    setSeoPageModalOpen(false);
  };

  // Handle opening the delete confirmation
  const handleOpenDeleteConfirm = (seoPage) => {
    setSeoPageToDelete(seoPage);
    setDeleteConfirmOpen(true);
  };

  // Handle deleting a SEO page
  const handleDeleteSeoPage = async () => {
    if (!seoPageToDelete) return;
    try {
      await deleteSeoPageMutation.mutateAsync(seoPageToDelete._id);
      setDeleteConfirmOpen(false);
      setSeoPageToDelete(null);
    } catch (error) {
      console.error('Failed to delete SEO page:', error);
    }
  };
  const handleOpenAddModal = () => {
    setSelectedSeoPage(null);
    setSeoPageModalMode('add');
    setSeoPageModalOpen(true);
  };

  // Add this new function for editing
  const handleOpenEditModal = (seoPage) => {
    setSelectedSeoPage(seoPage);
    setSeoPageModalMode('edit');
    setSeoPageModalOpen(true);
  };
  // Reset all filters and search
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setPagination({ ...pagination, pageIndex: 0 });
  };

  // Handle status filter changes
  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination({ ...pagination, pageIndex: 0 });
  };

  // Format status for display (Active/Inactive)
  const formatStatus = (status) => {
    return status ? 'Active' : 'Inactive';
  };

  // Table columns definition
  const columns = useMemo(
    () => [
      {
        header: '#',
        size: 40,
        cell: ({ row, table }) => {
          const index = table.getSortedRowModel().rows.indexOf(row);
          return (
            <span className="text-sm font-medium text-mono">
              {index + 1 + pagination.pageIndex * pagination.pageSize}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
        },
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Page Name',
        size: 200,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono hover:text-primary-active">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
        },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        size: 80,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${
              row.original.status ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {formatStatus(row.original.status)}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenEditModal(row.original)}
              className="h-8 w-8 p-0"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenDeleteConfirm(row.original)}
              className="h-8 w-8 p-0"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-8" />,
        },
      },
    ],
    [pagination.pageIndex, pagination.pageSize],
  );

  // React Table configuration
  const table = useReactTable({
    data: data?.data || [],
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => row._id,
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  // DataGrid Toolbar Component
  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery);
    const inputRef = useRef(null);

    // Debounced search
    useEffect(() => {
      const timer = setTimeout(() => {
        if (inputValue !== searchQuery) {
          setSearchQuery(inputValue);
          setPagination((prev) => ({ ...prev, pageIndex: 0 }));
        }
      }, 500);

      return () => clearTimeout(timer);
    }, [inputValue, searchQuery]);

    // Keep focus on input after search
    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            {/* Search Input */}
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search pages..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
                noAutoCapitalize
              />
              {inputValue.length > 0 && (
                <Button
                  mode="icon"
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setSearchQuery('');
                    setInputValue('');
                  }}
                >
                  <X />
                </Button>
              )}
            </div>

            {/* Status Filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter />
                  Status
                  {selectedStatuses.length > 0 && (
                    <Badge size="sm" appearance="stroke">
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
                  <div className="space-y-3">
                    {['Active', 'Inactive'].map((status) => (
                      <div key={status} className="flex items-center gap-2.5">
                        <Checkbox
                          id={`status-${status}`}
                          checked={selectedStatuses.includes(
                            status.toLowerCase(),
                          )}
                          onCheckedChange={(checked) =>
                            handleStatusChange(
                              checked === true,
                              status.toLowerCase(),
                            )
                          }
                        />
                        <Label
                          htmlFor={`status-${status}`}
                          className="grow font-normal"
                        >
                          {status}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            {/* Reset Filters Button */}
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={searchQuery === '' && selectedStatuses.length === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {/* Add SEO Page Button */}
        <Button
          variant="primary"
          onClick={handleOpenAddModal}
          disabled={isLoading}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New
        </Button>
      </CardHeader>
    );
  };

  return (
    <>
      {/* Main Data Grid */}
      <DataGrid
        table={table}
        recordCount={data?.pagination?.total || 0}
        isLoading={isLoading}
        tableLayout={{
          cellBorder: true,
        }}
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

      {/* SEO Page Form Modal */}
      <SeoPageFormModal
        open={seoPageModalOpen}
        onClose={handleCloseSeoPageModal}
        seoPage={selectedSeoPage}
        mode={seoPageModalMode}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteSeoPage}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setSeoPageToDelete(null);
        }}
        title="Delete SEO Page?"
        description={`Are you sure you want to delete the page "${seoPageToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        isLoading={deleteSeoPageMutation.isPending}
      />
    </>
  );
};

export default SeoPageList;
