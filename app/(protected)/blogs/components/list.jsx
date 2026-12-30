'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deleteBlog, fetchBlogs } from '@/data/blog-api';
import { usePermission } from '@/hooks/use-permission';
import { RiErrorWarningFill } from '@remixicon/react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { format, isAfter, isSameDay } from 'date-fns';
import {
  CalendarDays,
  Filter,
  Image,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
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

const BlogListTable = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd    = permissions.includes('add-other-blogs');
  const canDelete = permissions.includes('delete-other-blogs');

  // ── State ─────────────────────────────────────────────────
  const [errors, setErrors] = useState({});
  const router = useRouter();
  const inputRef = useRef(null);

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [totalCount, setTotalCount] = useState(0);
  const [blogs, setBlogs] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));

  const [blogToDelete, setBlogToDelete] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);

  // ── Handlers ──────────────────────────────────────────────
  const validateDates = (start, end) => {
    const newErrors = {};
    if (start && end) {
      const startDateObj = new Date(start);
      const endDateObj = new Date(end);
      if (isAfter(startDateObj, endDateObj) && !isSameDay(startDateObj, endDateObj)) {
        newErrors.dateRange = 'From date must be less than or equal to to date';
      }
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleStartDateSelect = (date) => {
    const formattedDate = date ? format(date, 'yyyy-MM-dd') : '';
    setStartDate(formattedDate);
    validateDates(formattedDate, endDate);
  };

  const handleEndDateSelect = (date) => {
    const formattedDate = date ? format(date, 'yyyy-MM-dd') : '';
    setEndDate(formattedDate);
    validateDates(startDate, formattedDate);
  };

  const handleStatusChange = (checked, value) => {
    const statusValue = value === 'Active' ? 'true' : 'false';
    setSelectedStatuses((prev) =>
      checked ? [...prev, statusValue] : prev.filter((v) => v !== statusValue),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setStartDate('');
    setEndDate(format(new Date(), 'yyyy-MM-dd'));
    setErrors({});
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  };

  const triggerDeleteBlog = (blog) => {
    setConfirmDeleteOpen(true);
    setBlogToDelete(blog);
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!blogToDelete) return;
    setIsDeleting(true);
    try {
      await deleteBlog(blogToDelete._id);
      setBlogs((prev) => prev.filter((p) => p._id !== blogToDelete._id));
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setIsDeleting(false);
      setConfirmDeleteOpen(false);
      setBlogToDelete(null);
    }
  }, [blogToDelete]);

  // ── Data fetching ─────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: searchQuery,
        status: selectedStatuses,
      };
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      const response = await fetchBlogs(params);
      setBlogs(response.blogs || []);
      setTotalCount(response.pagination?.total || 0);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error(error.message || 'Failed to fetch blogs', {
        position: TOASTER_POSITION,
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    searchQuery,
    selectedStatuses,
    startDate,
    endDate,
  ]);

  useEffect(() => {
    if (Object.keys(errors).length === 0 && (!startDate || (startDate && endDate))) {
      fetchData();
    }
  }, [fetchData, errors, startDate, endDate]);

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate      = permissions.includes('update-other-blogs');
    const _canDelete      = permissions.includes('delete-other-blogs');
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        id: '_id',
        accessorKey: '_id',
        header: '#',
        size: 25,
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.getState().pagination;
          return (
            <span className="text-sm font-medium text-mono">
              {pageIndex * pageSize + row.index + 1}
            </span>
          );
        },
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'coverImage',
        accessorKey: 'coverImage',
        header: 'Cover Image',
        size: 100,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={`${row.original.coverImage}`}
              alt={row.original.title}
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
        id: 'bannerImage',
        accessorKey: 'bannerImage',
        header: 'Banner Image',
        size: 100,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={`${row.original.bannerImage}`}
              alt={row.original.title}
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
        id: 'title',
        accessorKey: 'title',
        header: () => 'Title',
        size: 200,
        cell: ({ row }) => (
          <div>
            <span className="text-sm font-medium text-mono hover:text-primary-active">
              {row.original.title}
            </span>
          </div>
        ),
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'category',
        accessorKey: 'category.name',
        header: 'Category',
        size: 150,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2 text-ellipsis overflow-hidden hover:text-primary-active">
            {row.original.category || 'Not Found'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-32" /> },
      },
      {
        id: 'createdAt',
        accessorKey: 'createdAt',
        header: () => 'Created On',
        size: 120,
        cell: (info) => {
          const date = new Date(info.getValue());
          const formatted = `${String(date.getDate()).padStart(2, '0')}-${String(
            date.getMonth() + 1,
          ).padStart(2, '0')}-${date.getFullYear()}`;
          return <span className="text-sm font-medium text-mono">{formatted}</span>;
        },
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: () => 'Status',
        size: 100,
        cell: (info) => {
          const isActive = info.getValue();
          return (
            <span className={`text-sm font-medium ${isActive ? 'text-green-500' : 'text-red-500'}`}>
              {isActive ? 'Active' : 'Inactive'}
            </span>
          );
        },
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
    ];

    if (_showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 110,
        cell: ({ row }) => (
          <div className="flex gap-1">
            {_canUpdate && (
              <Button
                size="sm"
                className="hover:text-primary"
                variant="outline"
                onClick={() => router.push(`/blogs/${row.original._id}/edit`)}
                title="Edit Blog"
              >
                <Pencil />
              </Button>
            )}
            {_canDelete && (
              <Button
                className="hover:text-primary"
                size="sm"
                variant="outline"
                onClick={() => triggerDeleteBlog(row.original)}
                title="Delete Blog"
              >
                <Trash />
              </Button>
            )}
          </div>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      });
    }

    return base;
  }, [permissions]);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: blogs,
    columns,
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  // ── Toolbar ───────────────────────────────────────────────
  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery);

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
                placeholder="Search Blogs..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="ps-9 w-64"
              />
              {inputValue.length > 0 && (
                <Button
                  mode="icon"
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setInputValue('');
                    setSearchQuery('');
                  }}
                >
                  <X />
                </Button>
              )}
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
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
                            status === 'Active' ? 'true' : 'false',
                          )}
                          onCheckedChange={(checked) =>
                            handleStatusChange(checked === true, status)
                          }
                        />
                        <Label htmlFor={`status-${status}`} className="grow font-normal">
                          {status}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="mr-2 h-4 w-4" />
                  Duration
                  {(startDate || endDate) && (
                    <Badge size="sm" appearance="stroke">
                      {startDate && endDate ? 2 : 1}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-4" align="start">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="startDate" className="text-sm font-medium leading-none">
                      From Date
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          mode="input"
                          variant="outline"
                          id="startDate"
                          className={cn('w-full data-[state=open]:border-primary', !startDate && 'text-muted-foreground')}
                        >
                          <CalendarDays className="-ms-0.5" />
                          {startDate ? format(new Date(startDate), 'LLL dd, y') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="single"
                          defaultMonth={startDate ? new Date(startDate) : undefined}
                          selected={startDate ? new Date(startDate) : undefined}
                          onSelect={handleStartDateSelect}
                          numberOfMonths={1}
                          disabled={{ after: endDate ? new Date(endDate) : undefined }}
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.startDate && (
                      <p className="text-sm text-red-500">{errors.startDate}</p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label htmlFor="endDate" className="text-sm font-medium leading-none">
                      To Date
                    </Label>
                    <Popover>
                      <PopoverTrigger asChild>
                        <Button
                          mode="input"
                          variant="outline"
                          id="endDate"
                          className={cn('w-full data-[state=open]:border-primary', !endDate && 'text-muted-foreground')}
                        >
                          <CalendarDays className="-ms-0.5" />
                          {endDate ? format(new Date(endDate), 'LLL dd, y') : <span>Pick a date</span>}
                        </Button>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar
                          initialFocus
                          mode="single"
                          defaultMonth={endDate ? new Date(endDate) : new Date()}
                          selected={endDate ? new Date(endDate) : new Date()}
                          onSelect={handleEndDateSelect}
                          numberOfMonths={1}
                          disabled={{ before: startDate ? new Date(startDate) : undefined }}
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.endDate && (
                      <p className="text-sm text-red-500">{errors.endDate}</p>
                    )}
                    {errors.dateRange && (
                      <p className="text-sm text-red-500">{errors.dateRange}</p>
                    )}
                  </div>
                </div>
              </PopoverContent>
            </Popover>

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 bg-transparent"
              onClick={handleResetFilters}
              disabled={
                searchQuery === '' &&
                selectedStatuses.length === 0 &&
                startDate === '' &&
                endDate === format(new Date(), 'yyyy-MM-dd')
              }
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {canAdd && (
          <Link href="/blogs/add">
            <Button variant="primary">
              <Plus className="mr-2 h-4 w-4" />
              Add New
            </Button>
          </Link>
        )}
      </CardHeader>
    );
  };

  // ── Render ────────────────────────────────────────────────
  return (
    <>
      <DataGrid
        table={table}
        recordCount={totalCount}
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

      <ConfirmDismissDialog
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmDeleteOpen(false);
          setBlogToDelete(null);
        }}
        title="Delete Blog"
        description={`Are you sure you want to delete the blog "${blogToDelete?.title}"?`}
        confirmText="Yes, Delete!"
        isLoading={isDeleting}
        canDelete={canDelete}
      />
    </>
  );
};

export default BlogListTable;