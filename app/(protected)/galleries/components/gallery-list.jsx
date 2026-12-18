'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteGallery,
  useGetGalleries,
  useGetGalleryCategories,
} from '@/data/gallery-api';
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
import GalleryFormModal from './gallery-modal';

const GalleryList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-websitemanagement-galleries');
  const canUpdate = permissions.includes('update-websitemanagement-galleries');
  const canDelete = permissions.includes('delete-websitemanagement-galleries');

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedGallery, setSelectedGallery] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [galleryToDelete, setGalleryToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading } = useGetGalleries({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    categoryFilters: selectedCategories,
  });

  // Plain array from /gallery-category/get
  const { data: galleryCategories = [] } = useGetGalleryCategories();

  const deleteMutation = useDeleteGallery();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedGallery(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (gallery) => {
    setSelectedGallery(gallery);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedGallery(null);
  };

  const handleOpenDeleteConfirm = (gallery) => {
    setGalleryToDelete(gallery);
    setDeleteConfirmOpen(true);
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategories([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleDeleteGallery = async () => {
    if (!galleryToDelete) return;
    try {
      await deleteMutation.mutateAsync(galleryToDelete._id);
      setDeleteConfirmOpen(false);
      setGalleryToDelete(null);
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete gallery:', error);
    }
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

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const showActionsCol = canUpdate || canDelete;

    const base = [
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
        id: 'images',
        header: 'Images',
        size: 220,
        cell: ({ row }) => {
          const items = Array.isArray(row.original.images)
            ? row.original.images
            : [];
          const visibleItems = items.slice(0, 4);
          const extraCount = items.length - visibleItems.length;

          return (
            <div className="flex items-center gap-1.5">
              {visibleItems.length > 0 ? (
                visibleItems.map((item, idx) => (
                  <Avatar
                    key={item._id || idx}
                    className="h-10 w-10 rounded-lg border"
                  >
                    <AvatarImage
                      style={{ objectFit: 'cover' }}
                      src={resolveFileUrl(item.image) || undefined}
                      alt={item.imageAlt || 'Gallery image'}
                      className="rounded-lg"
                    />
                    <AvatarFallback className="bg-gray-100 rounded-lg">
                      <ImageIcon className="h-4 w-4 text-gray-400" />
                    </AvatarFallback>
                  </Avatar>
                ))
              ) : (
                <Avatar className="h-10 w-10 rounded-lg border">
                  <AvatarFallback className="bg-gray-100 rounded-lg">
                    <ImageIcon className="h-4 w-4 text-gray-400" />
                  </AvatarFallback>
                </Avatar>
              )}
              {extraCount > 0 && (
                <Badge variant="secondary" size="sm">
                  +{extraCount}
                </Badge>
              )}
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-10 w-36 rounded-lg" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'galleryCategory',
        header: 'Gallery Category',
        size: 180,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.galleryCategoryId?.name || '-'}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'imageCount',
        header: 'Total Images',
        size: 110,
        cell: ({ row }) => {
          const count = Array.isArray(row.original.images)
            ? row.original.images.length
            : 0;
          return (
            <Badge variant="outline">
              {count} {count === 1 ? 'Image' : 'Images'}
            </Badge>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-5 w-20" />,
          cellClassName: 'border-r',
        },
      },
    ];

    if (showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex space-x-2">
            {canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
                title="Edit Gallery"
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
                title="Delete Gallery"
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
  }, [canUpdate, canDelete, pagination.pageIndex, pagination.pageSize]);

  // ── Table ─────────────────────────────────────────────────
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
      inputRef.current?.focus();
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
                placeholder="Search Galleries..."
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
                    Category Filters
                  </div>
                  <div className="max-h-56 overflow-y-auto space-y-2.5">
                    {galleryCategories.length === 0 ? (
                      <p className="text-xs text-muted-foreground">
                        No categories available
                      </p>
                    ) : (
                      galleryCategories.map((cat) => (
                        <div
                          key={cat._id}
                          className="flex items-center gap-2.5"
                        >
                          <Checkbox
                            id={`cat-${cat._id}`}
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
                            htmlFor={`cat-${cat._id}`}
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

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleResetFilters}
              disabled={searchQuery === '' && selectedCategories.length === 0}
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

      {/* The modal fetches its own categories */}
      <GalleryFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        gallery={selectedGallery}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteGallery}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setGalleryToDelete(null);
        }}
        title="Delete Gallery"
        description={`Are you sure you want to delete "${galleryToDelete?.galleryCategoryId?.name || 'this gallery'}"?`}
        confirmText="Yes, Delete!"
        cancelText="Cancel"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default GalleryList;
