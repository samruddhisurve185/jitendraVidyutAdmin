'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteTestimonial,
  useGetTestimonials,
} from '@/data/testimonial-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Eye,
  Filter,
  Image,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Star,
  Trash,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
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
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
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
import TestimonialFormModal from './testimonial-modal';

const TestimonialList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-websitemanagement-testimonials');
  const canDelete = permissions.includes(
    'delete-websitemanagement-testimonials',
  );

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedTestimonial, setSelectedTestimonial] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [testimonialToDelete, setTestimonialToDelete] = useState(null);
  const [viewCommentModalOpen, setViewCommentModalOpen] = useState(false);
  const [currentComment, setCurrentComment] = useState('');

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading, refetch } = useGetTestimonials({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });
  const deleteMutation = useDeleteTestimonial();
  const baseURL =
    process.env.NEXT_PUBLIC_API_URL?.replace('/admin', '') ||
    'http://localhost:8000';

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedTestimonial(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (testimonial) => {
    setSelectedTestimonial(testimonial);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedTestimonial(null);
    refetch();
  };

  const handleOpenDeleteConfirm = (testimonial) => {
    setTestimonialToDelete(testimonial);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteTestimonial = async () => {
    if (!testimonialToDelete) return;
    try {
      await deleteMutation.mutateAsync(testimonialToDelete._id);
      setDeleteConfirmOpen(false);
      setTestimonialToDelete(null);
      refetch();
    } catch (error) {
      console.error('Failed to delete testimonial:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStatusChange = (checked, status) => {
    setSelectedStatuses((previous) =>
      checked
        ? previous.includes(status)
          ? previous
          : [...previous, status]
        : previous.filter((selectedStatus) => selectedStatus !== status),
    );
    setPagination((previous) => ({ ...previous, pageIndex: 0 }));
  };

  const handleViewComment = (comment) => {
    setCurrentComment(comment || '');
    setViewCommentModalOpen(true);
  };

  // Star Rating Component
  const StarRating = ({ rating }) => {
    const numRating = parseInt(rating) || 0;
    return (
      <div className="flex gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              'h-4 w-4',
              star <= numRating
                ? 'fill-yellow-400 text-yellow-400'
                : 'text-gray-300',
            )}
          />
        ))}
      </div>
    );
  };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes(
      'update-websitemanagement-testimonials',
    );
    const _canDelete = permissions.includes(
      'delete-websitemanagement-testimonials',
    );
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        header: '#',
        size: 50,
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
        id: 'profileImage',
        accessorKey: 'profileImage',
        header: 'Profile Image',
        size: 80,
        cell: ({ row }) => {
          const image = row.original.profileImage;
          const imageSrc =
            typeof image === 'string'
              ? image.startsWith('http')
                ? image
                : `${baseURL}/${image}`
              : undefined;

          return (
            <Avatar className="h-12 w-12 rounded-lg">
              <AvatarImage
                style={{ objectFit: 'cover' }}
                src={imageSrc}
                alt={row.original.profileImageAlt || row.original.name}
                className="rounded-lg"
              />
              <AvatarFallback className="bg-gray-100 rounded-lg">
                <Image className="h-5 w-5 text-gray-400" />
              </AvatarFallback>
            </Avatar>
          );
        },
        meta: { skeleton: <Skeleton className="h-12 w-12 rounded-lg" /> },
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 200,
        cell: ({ row }) => (
          <div>
            <span className="text-sm font-medium text-mono line-clamp-2">
              {row.original.name}
            </span>
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'rating',
        header: 'Rating',
        size: 100,
        cell: ({ row }) => <StarRating rating={row.original.rating} />,
        meta: { skeleton: <Skeleton className="h-4 w-20" /> },
      },
      {
        accessorKey: 'sequence',
        header: 'Sequence',
        size: 90,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.sequence ?? '-'}</span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-16" /> },
      },
      {
        id: 'category',
        header: 'Category',
        size: 150,
        cell: ({ row }) => (
          <span className="text-sm">
            {row.original.isGeneral ? 'General' : 'Service'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-32" /> },
      },
      {
        accessorKey: 'location',
        header: 'Location',
        size: 130,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.location || '-'}</span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-28" /> },
      },
      {
        accessorKey: 'comment',
        header: 'Comment',
        size: 90,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewComment(row.original.comment)}
            className="h-8 w-8 p-0"
            title="View comment"
          >
            <Eye className="h-4 w-4" />
          </Button>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-8" /> },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 90,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${
              row.original.status ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {row.original.status ? 'Active' : 'Inactive'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-16" /> },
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
                title="Edit Testimonial"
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
                title="Delete Testimonial"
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
                placeholder="Search Testimonials..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
                noAutoCapitalize
              />
              {inputValue && (
                <Button
                  variant="ghost"
                  type="button"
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
                    Status Filters
                  </div>
                  {['Active', 'Inactive'].map((status) => {
                    const value = status.toLowerCase();
                    return (
                      <div key={status} className="flex items-center gap-2.5">
                        <Checkbox
                          id={`testimonial-status-${value}`}
                          checked={selectedStatuses.includes(value)}
                          onCheckedChange={(checked) =>
                            handleStatusChange(checked === true, value)
                          }
                        />
                        <Label
                          htmlFor={`testimonial-status-${value}`}
                          className="grow font-normal"
                        >
                          {status}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              </PopoverContent>
            </Popover>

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

      <TestimonialFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        testimonial={selectedTestimonial}
        mode={formModalMode}
      />

      <Dialog
        open={viewCommentModalOpen}
        onOpenChange={setViewCommentModalOpen}
      >
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>Testimonial Comment</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto rounded-lg bg-muted p-4">
            <p className="whitespace-pre-wrap text-sm">{currentComment}</p>
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteTestimonial}
        title="Delete Testimonial"
        description={`Are you sure you want to delete "${testimonialToDelete?.name}"?`}
        confirmText="Yes Delete!"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default TestimonialList;
