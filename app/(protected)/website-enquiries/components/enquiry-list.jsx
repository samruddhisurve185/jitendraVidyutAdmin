'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useDeleteEnquiry, useGetEnquiries } from '@/data/enquiry-api';
import { RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  CalendarDays,
  Filter,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import {
  ENQUIRY_DURATIONS,
  ENQUIRY_STATUSES,
} from '../schemas/enquirySchema';
import AddEnquiryModal from './add-enquiry-modal';
import UpdateStatusModal from './update-status-modal';

export const STATUS_BADGE_STYLES = {
  New: 'bg-blue-50 text-blue-600 border-blue-200',
  Inprogress: 'bg-amber-50 text-amber-700 border-amber-200',
  'Not-Intrested': 'bg-red-50 text-red-600 border-red-200',
  Won: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Closed: 'bg-slate-100 text-slate-700 border-slate-200',
};

const formatDateTime = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });
};

const EnquiryList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canView = permissions.includes('view-othermanagement-websiteenquiries');
  const canAdd = permissions.includes('add-othermanagement-websiteenquiries');
  const canUpdate = permissions.includes(
    'update-othermanagement-websiteenquiries',
  );
  const canDelete = permissions.includes(
    'delete-othermanagement-websiteenquiries',
  );

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedDuration, setSelectedDuration] = useState('all');

  const [addModalOpen, setAddModalOpen] = useState(false);
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const [viewMessageOpen, setViewMessageOpen] = useState(false);
  const [currentMessage, setCurrentMessage] = useState('');

  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [enquiryToDelete, setEnquiryToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading, isError, error } = useGetEnquiries({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
    duration: selectedDuration,
  });

  const deleteMutation = useDeleteEnquiry();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenStatusModal = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setStatusModalOpen(true);
  };

  const handleCloseStatusModal = () => {
    setStatusModalOpen(false);
    setSelectedEnquiry(null);
  };

  const handleOpenDeleteConfirm = (enquiry) => {
    setEnquiryToDelete(enquiry);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteEnquiry = async () => {
    if (!enquiryToDelete) return;
    try {
      await deleteMutation.mutateAsync(enquiryToDelete._id);
      setDeleteConfirmOpen(false);
      setEnquiryToDelete(null);
    } catch (err) {
      console.error('Failed to delete enquiry:', err);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setSelectedDuration('all');
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleDurationChange = (value) => {
    setSelectedDuration(value);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleStatusFilterChange = (checked, status) => {
    setSelectedStatuses((prev) =>
      checked
        ? prev.includes(status)
          ? prev
          : [...prev, status]
        : prev.filter((item) => item !== status),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    return [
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
        id: 'name',
        header: 'Name',
        size: 210,
        cell: ({ row }) => {
          const fullName = [row.original.firstName, row.original.lastName]
            .filter(Boolean)
            .join(' ')
            .trim();

          return (
            <div className="flex flex-col gap-1">
              <span className="text-sm font-semibold text-mono">
                {fullName || '-'}
              </span>
              {(canView || canDelete) && (
                <div className="flex items-center gap-3 text-xs font-medium">
                  {canView && (
                    <Link
                      href={`/website-enquiries/${row.original._id}`}
                      className="text-emerald-600 hover:underline"
                    >
                      View
                    </Link>
                  )}
                  {canDelete && (
                    <button
                      type="button"
                      onClick={() => handleOpenDeleteConfirm(row.original)}
                      className="text-red-600 hover:underline cursor-pointer"
                    >
                      Delete
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-8 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'contactDetails',
        header: 'Contact Details',
        size: 210,
        cell: ({ row }) => {
          const phoneDisplay = [
            row.original.countryCode,
            row.original.phone,
          ]
            .filter(Boolean)
            .join(' ');
          return (
            <div className="flex flex-col gap-0.5 text-sm">
              <span className="font-medium text-mono">
                {phoneDisplay || '-'}
              </span>
              {row.original.email && (
                <span className="text-xs text-muted-foreground break-all">
                  {row.original.email}
                </span>
              )}
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-8 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'subject',
        header: 'Service',
        size: 180,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.serviceId?.title || row.original.subject || '-'}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'message',
        header: 'Message',
        size: 90,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setCurrentMessage(row.original.message || '');
              setViewMessageOpen(true);
            }}
            className="h-8 w-8 p-0"
            title="View Message"
          >
            <Info className="h-4 w-4" />
          </Button>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-8" />,
          cellClassName: 'border-r',
        },
      },
      // {
      //   accessorKey: 'followupdate',
      //   header: 'Follow Up Date',
      //   size: 165,
      //   cell: ({ row }) => (
      //     <span className="text-sm text-mono">
      //       {formatDateTime(row.original.followupdate)}
      //     </span>
      //   ),
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-32" />,
      //     cellClassName: 'border-r',
      //   },
      // },
      // {
      //   accessorKey: 'adminRemark',
      //   header: 'Admin Remark',
      //   size: 180,
      //   cell: ({ row }) => (
      //     <span className="text-sm text-muted-foreground line-clamp-2">
      //       {row.original.adminRemark || '-'}
      //     </span>
      //   ),
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-32" />,
      //     cellClassName: 'border-r',
      //   },
      // },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 160,
        cell: ({ row }) => {
          const currentStatus = row.original.status || 'New';
          const badgeClass =
            STATUS_BADGE_STYLES[currentStatus] ||
            'bg-gray-100 text-gray-700 border-gray-200';

          return (
            <div className="flex items-center justify-between gap-2">
              <Badge
                variant="outline"
                className={`font-medium whitespace-nowrap ${badgeClass}`}
              >
                {currentStatus}
              </Badge>
              {canUpdate && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenStatusModal(row.original)}
                  className="h-7 w-7 p-0 shrink-0"
                  title="Update Enquiry Status"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
              )}
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-6 w-28" />,
        },
      },
    ];
  }, [
    pagination.pageIndex,
    pagination.pageSize,
    canView,
    canUpdate,
    canDelete,
  ]);

  const tableData = useMemo(() => data?.data || [], [data?.data]);

  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => String(row._id),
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
                placeholder="Search Website Enquiries..."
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
              <PopoverContent className="w-48 p-3" align="start">
                <div className="space-y-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Status Filters
                  </div>
                  {ENQUIRY_STATUSES.map((status) => (
                    <div key={status} className="flex items-center gap-2.5">
                      <Checkbox
                        id={`enq-status-${status}`}
                        checked={selectedStatuses.includes(status)}
                        onCheckedChange={(checked) =>
                          handleStatusFilterChange(checked === true, status)
                        }
                      />
                      <Label
                        htmlFor={`enq-status-${status}`}
                        className="grow font-normal cursor-pointer"
                      >
                        {status}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            {/* <Select
              value={selectedDuration}
              onValueChange={handleDurationChange}
              disabled={isLoading}
            >
              <SelectTrigger className="w-[165px]">
                <div className="flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4 text-muted-foreground shrink-0" />
                  <SelectValue placeholder="Duration" />
                </div>
              </SelectTrigger>
              <SelectContent>
                {ENQUIRY_DURATIONS.map((item) => (
                  <SelectItem key={item.value} value={item.value}>
                    {item.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select> */}

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleResetFilters}
              disabled={
                searchQuery === '' &&
                selectedStatuses.length === 0 &&
                selectedDuration === 'all'
              }
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {canAdd && (
          <Button
            variant="primary"
            onClick={() => setAddModalOpen(true)}
            disabled={isLoading}
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New
          </Button>
        )}
      </CardHeader>
    );
  };

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>Error loading enquiries</AlertTitle>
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

      <AddEnquiryModal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        resetFilters={handleResetFilters}
      />

      <UpdateStatusModal
        open={statusModalOpen}
        onClose={handleCloseStatusModal}
        enquiry={selectedEnquiry}
        resetFilters={handleResetFilters}
      />

      {/* View Message Modal */}
      <Dialog open={viewMessageOpen} onOpenChange={setViewMessageOpen}>
        <DialogContent className="sm:max-w-[560px]">
          <DialogHeader>
            <DialogTitle>Enquiry Message</DialogTitle>
          </DialogHeader>
          <div className="rounded-lg bg-gray-50 p-4 text-sm whitespace-pre-wrap break-words max-h-[55vh] overflow-y-auto">
            {currentMessage || 'No message available'}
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
        onConfirm={handleDeleteEnquiry}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setEnquiryToDelete(null);
        }}
        title="Delete Website Enquiry"
        description={`Are you sure you want to delete the enquiry from "${[enquiryToDelete?.firstName, enquiryToDelete?.lastName].filter(Boolean).join(' ')}"?`}
        confirmText="Yes, Delete!"
        cancelText="Cancel"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default EnquiryList;
