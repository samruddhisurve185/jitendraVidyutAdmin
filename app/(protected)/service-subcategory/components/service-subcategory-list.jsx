'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteServiceSubcategory,
  useGetServiceCategories,
  useGetServiceSubcategories,
} from '@/data/service-subcategory-api';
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
import { resolveFileUrl } from '@/lib/upload';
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
import ServiceSubcategoryFormModal from './service-subcategory-modal';

const ServiceSubcategoryList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedSubcategory, setSelectedSubcategory] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [subcategoryToDelete, setSubcategoryToDelete] = useState(null);

  const { data, isLoading, isError, error } = useGetServiceSubcategories({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
    categoryFilters: selectedCategories,
  });

  // Categories come from the subcategory API file as a plain array
  const { data: serviceCategories = [] } = useGetServiceCategories();

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-websitemanagement-servicesubcategories');
  const canUpdate = hasPermission(
    'update-websitemanagement-servicesubcategories',
  );
  const canDelete = hasPermission(
    'delete-websitemanagement-servicesubcategories',
  );

  const deleteMutation = useDeleteServiceSubcategory();

  const handleOpenAddModal = () => {
    setSelectedSubcategory(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (subcategory) => {
    setSelectedSubcategory(subcategory);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedSubcategory(null);
  };

  const handleOpenDeleteConfirm = (subcategory) => {
    setSubcategoryToDelete(subcategory);
    setDeleteConfirmOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setSelectedCategories([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleDeleteSubcategory = async () => {
    if (!subcategoryToDelete) return;
    try {
      await deleteMutation.mutateAsync(subcategoryToDelete._id);
      setDeleteConfirmOpen(false);
      setSubcategoryToDelete(null);
      handleResetFilters();
    } catch (err) {
      console.error('Failed to delete service subcategory:', err);
    }
  };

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

  const handleCategoryFilterChange = (checked, categoryId) => {
    setSelectedCategories((prev) =>
      checked
        ? prev.includes(categoryId)
          ? prev
          : [...prev, categoryId]
        : prev.filter((id) => id !== categoryId),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const columns = useMemo(() => {
    const baseColumns = [
      {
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
        meta: {
          skeleton: <Skeleton className="h-10 w-10 rounded-lg" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 180,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'serviceCategory',
        header: 'Service Category',
        size: 170,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.serviceCategoryId?.name || '-'}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />,
          cellClassName: 'border-r',
        },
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
                title="Edit Service Subcategory"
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
                title="Delete Service Subcategory"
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

  const tableData = useMemo(() => data?.data || [], [data?.data]);

  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row, index) => row._id?.toString() || String(index),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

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

    useEffect(() => {
      setInputValue(searchQuery);
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Service Subcategories..."
                noAutoCapitalize
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
              />
              {inputValue.length > 0 && (
                <Button
                  variant="ghost"
                  size="icon"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setInputValue('');
                    setSearchQuery('');
                    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            {/* Category filter */}
            {/* <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-1" />
                  Category
                  {selectedCategories.length > 0 && (
                    <Badge size="sm" className="ml-1">
                      {selectedCategories.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-56 p-3" align="start">
                <div className="space-y-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Service Category Filter
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-2.5">
                    {serviceCategories.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No categories available
                      </p>
                    ) : (
                      serviceCategories.map((cat) => (
                        <div
                          key={cat._id}
                          className="flex items-center gap-2.5"
                        >
                          <Checkbox
                            id={`sc-cat-${cat._id}`}
                            checked={selectedCategories.includes(
                              String(cat._id),
                            )}
                            onCheckedChange={(checked) =>
                              handleCategoryFilterChange(
                                checked === true,
                                String(cat._id),
                              )
                            }
                          />
                          <Label
                            htmlFor={`sc-cat-${cat._id}`}
                            className="grow font-normal cursor-pointer"
                          >
                            {cat.name}
                          </Label>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover> */}

            {/* Status filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-1" />
                  Status
                  {selectedStatuses.length > 0 && (
                    <Badge size="sm" className="ml-1">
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
                  {['active', 'inactive'].map((status) => (
                    <div key={status} className="flex items-center gap-2.5">
                      <Checkbox
                        id={`sc-status-${status}`}
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={(checked) =>
                          handleStatusChange(checked === true, status)
                        }
                      />
                      <Label
                        htmlFor={`sc-status-${status}`}
                        className="grow font-normal capitalize cursor-pointer"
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
              size="icon"
              className="h-8 w-8"
              onClick={handleResetFilters}
              disabled={
                searchQuery === '' &&
                selectedStatuses.length === 0 &&
                selectedCategories.length === 0
              }
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {canCreate && (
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

  return (
    <>
      {isError && (
        <Alert variant="mono" icon="error" className="mb-4">
          <AlertIcon>
            <RiErrorWarningFill />
          </AlertIcon>
          <AlertTitle>Error loading service subcategories</AlertTitle>
          <AlertDescription>
            {error?.response?.data?.message ||
              error?.message ||
              'Unable to load service subcategories.'}
          </AlertDescription>
        </Alert>
      )}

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

      {/* The modal fetches its own categories, so no category props are needed */}
      <ServiceSubcategoryFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        subcategory={selectedSubcategory}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteSubcategory}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setSubcategoryToDelete(null);
        }}
        title="Delete Service Subcategory"
        description={`Are you sure you want to delete "${subcategoryToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        cancelText="Cancel"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default ServiceSubcategoryList;