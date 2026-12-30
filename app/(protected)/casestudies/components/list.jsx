'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeleteCaseStudy, useGetCaseStudies } from '@/data/casestudy-api';
import { RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Filter,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Tags,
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

const STATUS_OPTIONS = ['active', 'inactive'];

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return `${String(parsed.getDate()).padStart(2, '0')}-${String(
    parsed.getMonth() + 1,
  ).padStart(2, '0')}-${parsed.getFullYear()}`;
};

const CaseStudyToolbar = ({
  searchQuery,
  onSearchChange,
  selectedStatuses,
  onStatusChange,
  onReset,
  canCreate,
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
            <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
            <Input
              placeholder="Search case studies..."
              noAutoCapitalize
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              className="ps-9 w-64"
            />
            {inputValue && (
              <Button
                variant="ghost"
                className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6 p-0"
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
                      id={`casestudy-status-${status}`}
                      checked={selectedStatuses.includes(status)}
                      onCheckedChange={(checked) =>
                        onStatusChange(checked === true, status)
                      }
                    />
                    <Label
                      htmlFor={`casestudy-status-${status}`}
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
            disabled={
              !searchQuery && !inputValue && selectedStatuses.length === 0
            }
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeading>

      {canCreate && (
        <Link href="/casestudies/add">
          <Button variant="primary" disabled={isLoading}>
            <Plus className="mr-2 h-4 w-4" />
            Add New
          </Button>
        </Link>
      )}
    </CardHeader>
  );
};

const CaseStudyListTable = () => {
  const router = useRouter();
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [caseStudyToDelete, setCaseStudyToDelete] = useState(null);

  // View Tags modal state
  const [viewTagsModalOpen, setViewTagsModalOpen] = useState(false);
  const [currentTags, setCurrentTags] = useState('');

  const { data, isLoading, isError, error } = useGetCaseStudies({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-websitemanagement-casestudies');
  const canUpdate = hasPermission('update-websitemanagement-casestudies');
  const canDelete = hasPermission('delete-websitemanagement-casestudies');

  const deleteMutation = useDeleteCaseStudy();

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

  const handleOpenDeleteConfirm = (item) => {
    setCaseStudyToDelete(item);
    setDeleteConfirmOpen(true);
  };

  const handleViewTags = (tags) => {
    setCurrentTags(tags || '');
    setViewTagsModalOpen(true);
  };

  const tableData = useMemo(() => data?.data || [], [data?.data]);
  const total = data?.pagination?.total || 0;

  const handleDeleteCaseStudy = async () => {
    if (!caseStudyToDelete) return;
    try {
      await deleteMutation.mutateAsync(caseStudyToDelete._id);
      setDeleteConfirmOpen(false);
      setCaseStudyToDelete(null);
      if (tableData.length === 1 && pagination.pageIndex > 0) {
        setPagination((prev) => ({ ...prev, pageIndex: prev.pageIndex - 1 }));
      }
    } catch (err) {
      console.error('Failed to delete case study:', err);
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
        size: 70,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={resolveFileUrl(row.original.image) || undefined}
              alt={row.original.imageAlt || row.original.name}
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
        accessorKey: 'name',
        header: 'Name',
        size: 220,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-44" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'caseStudyCategory',
        header: 'Category',
        size: 160,
        cell: ({ row }) => (
          <span className="text-sm">
            {row.original.caseStudyCategory?.name || '-'}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-28" />,
          cellClassName: 'border-r',
        },
      },
      // {
      //   id: 'services',
      //   header: 'Services',
      //   size: 180,
      //   cell: ({ row }) => {
      //     const serviceTitles = Array.isArray(row.original.services)
      //       ? row.original.services
      //           .map((s) => (s && typeof s === 'object' ? s.title : ''))
      //           .filter(Boolean)
      //           .join(', ')
      //       : '';
      //     return (
      //       <span className="text-sm line-clamp-2">
      //         {serviceTitles || '-'}
      //       </span>
      //     );
      //   },
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-28" />,
      //     cellClassName: 'border-r',
      //   },
      // },
      {
        id: 'tags',
        accessorKey: 'tags',
        header: 'Tags',
        size: 80,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewTags(row.original.tags)}
            className="h-8 w-8 p-0"
            title="View Tags"
          >
            <Tags className="h-4 w-4" />
          </Button>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-8" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'date',
        header: 'Date',
        size: 110,
        cell: ({ row }) => (
          <span className="text-sm font-medium">
            {formatDisplayDate(row.original.date)}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-24" />,
          cellClassName: 'border-r',
        },
      },
      // {
      //   id: 'mediaCount',
      //   header: 'Media',
      //   size: 90,
      //   cell: ({ row }) => {
      //     const count = Array.isArray(row.original.caseStudyMedia)
      //       ? row.original.caseStudyMedia.length
      //       : 0;
      //     return (
      //       <Badge variant="outline">
      //         {count} {count === 1 ? 'Item' : 'Items'}
      //       </Badge>
      //     );
      //   },
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-16" />,
      //     cellClassName: 'border-r',
      //   },
      // },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 90,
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
                onClick={() =>
                  router.push(`/casestudies/${row.original._id}/edit`)
                }
                className="h-8 w-8 p-0"
                title="Edit Case Study"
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
                title="Delete Case Study"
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
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    canUpdate,
    canDelete,
    router,
  ]);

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
        <AlertTitle>Error loading case studies</AlertTitle>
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
          <CaseStudyToolbar
            searchQuery={searchQuery}
            onSearchChange={handleSearchChange}
            selectedStatuses={selectedStatuses}
            onStatusChange={handleStatusChange}
            onReset={handleResetFilters}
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

      {/* View Tags Modal */}
      <Dialog open={viewTagsModalOpen} onOpenChange={setViewTagsModalOpen}>
        <DialogContent className="sm:max-w-[625px]">
          <DialogHeader>
            <DialogTitle>Case Study Tags</DialogTitle>
          </DialogHeader>

          <div className="p-4 bg-blue-50 rounded-lg flex flex-wrap gap-2">
            {currentTags && currentTags.trim() !== '' ? (
              currentTags
                .split(',')
                .map((tag) => tag.trim())
                .filter(Boolean)
                .map((tag, idx) => (
                  <span
                    key={`${tag}-${idx}`}
                    className="px-3 py-1 text-xs font-medium rounded-full border border-gray-300 text-gray-700 bg-gray-100"
                  >
                    {tag}
                  </span>
                ))
            ) : (
              <p className="text-sm text-gray-600">No Tags Found</p>
            )}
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
        onConfirm={handleDeleteCaseStudy}
        title="Delete Case Study"
        description={`Are you sure you want to delete "${caseStudyToDelete?.name ?? ''}"?`}
        confirmText="Yes, Delete"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default CaseStudyListTable;