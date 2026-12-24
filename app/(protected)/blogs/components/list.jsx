'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeleteBlog, useGetBlogs } from '@/data/blog-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { format } from 'date-fns';
import {
  CalendarDays,
  Filter,
  Image as ImageIcon,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash,
  X,
} from 'lucide-react';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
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
import AiBlogModal from './AiBlogModal';

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return `${String(parsed.getDate()).padStart(2, '0')}-${String(
    parsed.getMonth() + 1,
  ).padStart(2, '0')}-${parsed.getFullYear()}`;
};

const LANGUAGE_LABELS = {
  english: 'English',
  hindi: 'Hindi',
  marathi: 'Marathi',
};

export default function BlogListTable() {
  const router = useRouter();
  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-contentmanagement-blogs');
  const canEdit = hasPermission('update-contentmanagement-blogs');
  const canDelete = hasPermission('delete-contentmanagement-blogs');

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchInput, setSearchInput] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [aiModalOpen, setAiModalOpen] = useState(false);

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

  const handleStartDateSelect = (date) => {
    if (!date) {
      setStartDate('');
      setErrors((prev) => ({ ...prev, startDate: '', dateRange: '' }));
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      return;
    }
    const formatted = format(date, 'yyyy-MM-dd');
    if (endDate && new Date(formatted) > new Date(endDate)) {
      setErrors((prev) => ({
        ...prev,
        dateRange: 'From Date cannot be after To Date',
      }));
      return;
    }
    setStartDate(formatted);
    setErrors((prev) => ({ ...prev, startDate: '', dateRange: '' }));
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleEndDateSelect = (date) => {
    if (!date) {
      setEndDate('');
      setErrors((prev) => ({ ...prev, endDate: '', dateRange: '' }));
      setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      return;
    }
    const formatted = format(date, 'yyyy-MM-dd');
    if (startDate && new Date(formatted) < new Date(startDate)) {
      setErrors((prev) => ({
        ...prev,
        dateRange: 'To Date cannot be before From Date',
      }));
      return;
    }
    setEndDate(formatted);
    setErrors((prev) => ({ ...prev, endDate: '', dateRange: '' }));
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const { data, isLoading } = useGetBlogs({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
    startDate,
    endDate,
  });

  const deleteMutation = useDeleteBlog();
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
        id: 'image',
        header: 'Image',
        size: 70,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={
                row.original.coverImage
                  ? resolveFileUrl(row.original.coverImage)
                  : undefined
              }
              alt={row.original.coverImageAlt || row.original.title}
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
        accessorKey: 'title',
        header: 'Blog',
        cell: ({ row }) => (
          <div className="min-w-0">
            <div className="font-medium truncate max-w-[260px]">
              {row.original.title}
            </div>
            {row.original.subtitle ? (
              <div className="text-xs text-muted-foreground truncate max-w-[260px]">
                {row.original.subtitle}
              </div>
            ) : null}
          </div>
        ),
        meta: {
          skeleton: (
            <div className="space-y-1.5">
              <Skeleton className="h-4 w-44" />
              <Skeleton className="h-3 w-32" />
            </div>
          ),
          cellClassName: 'border-r',
        },
      },
      {
        id: 'category',
        header: 'Category',
        cell: ({ row }) => (
          <div className="text-sm">
            {row.original.blogCategory?.name || '-'}
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-28" />,
          cellClassName: 'border-r',
        },
      },
      /* Content Language column temporarily commented out (defaults to 'english')
      {
        id: 'language',
        header: 'Language',
        size: 110,
        cell: ({ row }) => (
          <Badge variant="outline">
            {LANGUAGE_LABELS[row.original.contentLanguage] || 'English'}
          </Badge>
        ),
        meta: {
          skeleton: <Skeleton className="h-6 w-16 rounded-full" />,
          cellClassName: 'border-r',
        },
      },
      */
      {
        id: 'publishDate',
        header: 'Publish Date',
        size: 120,
        cell: ({ row }) => formatDisplayDate(row.original.publishDate),
        meta: {
          skeleton: <Skeleton className="h-4 w-20" />,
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
                onClick={() => router.push(`/blogs/${row.original._id}/edit`)}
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
            <CardHeading className="flex items-center gap-2">
              <div className="relative w-64">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Search blogs..."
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
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <Filter className="mr-2 h-4 w-4" />
                    Status
                    {selectedStatuses.length > 0 && (
                      <Badge size="sm" className="ml-2">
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
                    {[
                      { value: 'true', label: 'Active' },
                      { value: 'false', label: 'Inactive' },
                    ].map((status) => (
                      <div
                        key={status.value}
                        className="flex items-center gap-2.5"
                      >
                        <Checkbox
                          id={`blog-status-${status.value}`}
                          checked={selectedStatuses.includes(status.value)}
                          onCheckedChange={(checked) =>
                            handleStatusChange(checked === true, status.value)
                          }
                        />
                        <Label
                          htmlFor={`blog-status-${status.value}`}
                          className="grow font-normal cursor-pointer"
                        >
                          {status.label}
                        </Label>
                      </div>
                    ))}
                  </div>
                </PopoverContent>
              </Popover>
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="outline" size="sm" className="h-9">
                    <Filter className="mr-2 h-4 w-4" />
                    Duration
                    {(startDate || endDate) && (
                      <Badge size="sm" appearance="stroke" className="ml-2">
                        {startDate && endDate ? 2 : 1}
                      </Badge>
                    )}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-4" align="start">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="startDate"
                        className="text-sm font-medium leading-none"
                      >
                        From Date
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            mode="input"
                            variant="outline"
                            id="startDate"
                            className={cn(
                              'w-full data-[state=open]:border-primary',
                              !startDate && 'text-muted-foreground',
                            )}
                          >
                            <CalendarDays className="-ms-0.5" />
                            {startDate ? (
                              format(new Date(startDate), 'LLL dd, y')
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            initialFocus
                            mode="single"
                            defaultMonth={
                              startDate ? new Date(startDate) : undefined
                            }
                            selected={
                              startDate ? new Date(startDate) : undefined
                            }
                            onSelect={handleStartDateSelect}
                            numberOfMonths={1}
                            disabled={{
                              after: endDate ? new Date(endDate) : undefined,
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.startDate && (
                        <p className="text-sm text-red-500">
                          {errors.startDate}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col gap-2">
                      <Label
                        htmlFor="endDate"
                        className="text-sm font-medium leading-none"
                      >
                        To Date
                      </Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button
                            mode="input"
                            variant="outline"
                            id="endDate"
                            className={cn(
                              'w-full data-[state=open]:border-primary',
                              !endDate && 'text-muted-foreground',
                            )}
                          >
                            <CalendarDays className="-ms-0.5" />
                            {endDate ? (
                              format(new Date(endDate), 'LLL dd, y')
                            ) : (
                              <span>Pick a date</span>
                            )}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            initialFocus
                            mode="single"
                            defaultMonth={
                              endDate ? new Date(endDate) : new Date()
                            }
                            selected={endDate ? new Date(endDate) : undefined}
                            onSelect={handleEndDateSelect}
                            numberOfMonths={1}
                            disabled={{
                              before: startDate
                                ? new Date(startDate)
                                : undefined,
                            }}
                          />
                        </PopoverContent>
                      </Popover>
                      {errors.endDate && (
                        <p className="text-sm text-red-500">{errors.endDate}</p>
                      )}
                      {errors.dateRange && (
                        <p className="text-sm text-red-500">
                          {errors.dateRange}
                        </p>
                      )}
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
              <Button
                variant="outline"
                size="sm"
                className="h-9 px-3"
                onClick={() => {
                  setSearchInput('');
                  setSearchQuery('');
                  setSelectedStatuses([]);
                  setStartDate('');
                  setEndDate('');
                  setErrors({});
                  setPagination((prev) => ({ ...prev, pageIndex: 0 }));
                }}
                disabled={
                  !searchInput &&
                  selectedStatuses.length === 0 &&
                  !startDate &&
                  !endDate
                }
                title="Reset"
              >
                <RotateCcw className="h-4 w-4" />
              </Button>
            </CardHeading>

            {canCreate && (
              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setAiModalOpen(true)}
                  disabled={isLoading}
                >
                  <Sparkles className="mr-2 h-4 w-4 text-primary" />
                  Add AI Blog & SEO
                </Button>
                <Link href="/blogs/add">
                  <Button variant="primary" disabled={isLoading}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New
                  </Button>
                </Link>
              </div>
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
        title="Delete Blog?"
        description={`Are you sure you want to delete "${deleteTarget?.title || ''}"? Linked blog FAQs will also be removed.`}
        confirmText="Delete"
      />

      <AiBlogModal open={aiModalOpen} onOpenChange={setAiModalOpen} />
    </>
  );
}
