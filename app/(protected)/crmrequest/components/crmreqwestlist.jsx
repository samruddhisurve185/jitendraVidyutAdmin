'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { fetchCrmRequests } from '@/data/crmrequest-api';
import { RiErrorWarningFill, RiInformationFill } from '@remixicon/react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { format, isAfter, isSameDay } from 'date-fns';
import { CalendarDays, Filter, RotateCcw, Search, X } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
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
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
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

const CrmListTable = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  // ── State ─────────────────────────────────────────────────
  const [errors, setErrors] = useState({});
  const router = useRouter();
  const inputRef = useRef(null);

  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [totalCount, setTotalCount] = useState(0);
  const [crmRequests, setCrmRequests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedDescription, setSelectedDescription] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  // ── Handlers ──────────────────────────────────────────────
  const validateDates = (start, end) => {
    const newErrors = {};
    if (start && end) {
      const startDateObj = new Date(start);
      const endDateObj = new Date(end);
      if (
        isAfter(startDateObj, endDateObj) &&
        !isSameDay(startDateObj, endDateObj)
      ) {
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

  const handleResetFilters = () => {
    setSearchQuery('');
    setStartDate('');
    setEndDate(format(new Date(), 'yyyy-MM-dd'));
    setErrors({});
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  };

  const handleDescriptionClick = (description) => {
    setSelectedDescription(description || 'No description available');
    setIsModalOpen(true);
  };

  // ── Data fetching ─────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const params = {
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: searchQuery,
      };
      if (startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }
      const response = await fetchCrmRequests(params);
      setCrmRequests(response.crmRequests || []);
      setTotalCount(response.pagination?.total || 0);
    } catch (error) {
      console.error('Fetch error:', error);
      toast.error(error.message || 'Failed to fetch CRM requests', {
        position: TOASTER_POSITION,
      });
    } finally {
      setIsLoading(false);
    }
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    searchQuery,
    startDate,
    endDate,
  ]);

  useEffect(() => {
    if (
      Object.keys(errors).length === 0 &&
      (!startDate || (startDate && endDate))
    ) {
      fetchData();
    }
  }, [fetchData, errors, startDate, endDate]);

  // ── Columns for CRM Requests ─────────────────────────────
  const columns = useMemo(() => {
    return [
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
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'partnerName',
        accessorKey: 'partnerName',
        header: 'Partner',
        size: 150,
        cell: ({ row }) => (
          <div>
            <span className="text-sm font-medium text-mono hover:text-primary-active">
              {row.original.partnerName || '-'}
            </span>
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-32" /> },
      },
      {
        id: 'softwareName',
        accessorKey: 'softwareName',
        header: 'Software Name',
        size: 180,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2 text-ellipsis overflow-hidden hover:text-primary-active">
            {row.original.softwareName || '-'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-40" /> },
      },

      {
        id: 'description',
        accessorKey: 'description',
        header: 'Description',
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center justify-center gap-2">
            <Button
              mode="icon"
              variant="ghost"
              size="sm"
              className="h-10 w-10 shrink-0"
              onClick={() => handleDescriptionClick(row.original.description)}
            >
              <RiInformationFill className="h-8 w-8" />
            </Button>
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-48" /> },
      },
      {
        id: 'createdAt',
        accessorKey: 'createdAt',
        header: 'Created On',
        size: 120,
        cell: (info) => {
          const date = new Date(info.getValue());
          const formatted = `${String(date.getDate()).padStart(2, '0')}-${String(
            date.getMonth() + 1,
          ).padStart(2, '0')}-${date.getFullYear()}`;
          return (
            <span className="text-sm font-medium text-mono">{formatted}</span>
          );
        },
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
      },
    ];
  }, []);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: crmRequests,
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
                placeholder="Search CRM Requests..."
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
                          selected={startDate ? new Date(startDate) : undefined}
                          onSelect={handleStartDateSelect}
                          numberOfMonths={1}
                          disabled={{
                            after: endDate ? new Date(endDate) : undefined,
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    {errors.startDate && (
                      <p className="text-sm text-red-500">{errors.startDate}</p>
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
                          selected={endDate ? new Date(endDate) : new Date()}
                          onSelect={handleEndDateSelect}
                          numberOfMonths={1}
                          disabled={{
                            before: startDate ? new Date(startDate) : undefined,
                          }}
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
                startDate === '' &&
                endDate === format(new Date(), 'yyyy-MM-dd')
              }
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>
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

      {/* Description Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Description</DialogTitle>
          </DialogHeader>
          <div className="py-4">
            <p className="text-sm text-muted-foreground whitespace-pre-wrap">
              {selectedDescription}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default CrmListTable;
