'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDeleteCustomerRequest, useGetCustomerRequests } from '@/data/request-management-api';
import { useGetTestimonials } from '@/data/testimonial-api';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { useQueryClient } from '@tanstack/react-query';
import { getCoreRowModel, getFilteredRowModel, getSortedRowModel, useReactTable } from '@tanstack/react-table';
import { Eye, Filter, Pencil, Plus, RotateCcw, Search, Share2, Trash, X } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardFooter, CardHeader, CardHeading, CardTable } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import { DataGridTable } from '@/components/ui/data-grid-table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import AddCustomerRequestModal from './AddCustomerRequestModal';


const mockMaidProfiles = [
  {
    _id: '507f1f77bcf86cd799439011',
    requestId: 'REQ-001',
    name: 'Sarah Johnson',
    number: '+91 98765 43210',
    requestType: 'Maid',
    address: 'New York, NY',
    status: 'active',
  },
  {
    _id: '507f1f77bcf86cd799439012',
    requestId: 'REQ-002',
    name: 'Maria Garcia',
    number: '+91 98765 43211',
    requestType: 'Cook',
    address: 'Los Angeles, CA',
    status: 'inactive',
  },
  {
    _id: '507f1f77bcf86cd799439013',
    requestId: 'REQ-003',
    name: 'Emma Wilson',
    number: '+91 98765 43212',
    requestType: 'Nanny',
    address: 'Chicago, IL',
    status: 'active',
  },
  {
    _id: '507f1f77bcf86cd799439014',
    requestId: 'REQ-004',
    name: 'Lisa Anderson',
    number: '+91 98765 43213',
    requestType: 'Elder Care',
    address: 'Houston, TX',
    status: 'active',
  },
  {
    _id: '507f1f77bcf86cd799439015',
    requestId: 'REQ-005',
    name: 'Anna Smith',
    number: '+91 98765 43214',
    requestType: 'Maid',
    address: 'Phoenix, AZ',
    status: 'inactive',
  },
  {
    _id: '507f1f77bcf86cd799439016',
    requestId: 'REQ-006',
    name: 'Jennifer Brown',
    number: '+91 98765 43215',
    requestType: 'Cook',
    address: 'Philadelphia, PA',
    status: 'active',
  },
  {
    _id: '507f1f77bcf86cd799439017',
    requestId: 'REQ-007',
    name: 'Carmen Rodriguez',
    number: '+91 98765 43216',
    requestType: 'Nanny',
    address: 'San Antonio, TX',
    status: 'active',
  },
  {
    _id: '507f1f77bcf86cd799439018',
    requestId: 'REQ-008',
    name: 'Monica Davis',
    number: '+91 98765 43217',
    requestType: 'Maid',
    address: 'San Diego, CA',
    status: 'inactive',
  },
];

const ServiceProfilesList = () => {
  const [customerRequests, setCustomerRequests] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [columnFilters, setColumnFilters] = useState([]);
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [rowSelection, setRowSelection] = useState({});
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState(null);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const queryClient = useQueryClient();

  const {
    data: customerReqs,
    isLoading: isLoadingCustomerReqs,
    isFetching: isFetchingCustomerReqs,
  } = useGetCustomerRequests({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  // console.log('Customer Requests Data:', customerReqs);

  useEffect(() => {
    if (customerReqs) {
      setCustomerRequests(customerReqs?.requests || []);
      setPagination((prevPagination) => ({
        ...prevPagination,
        pageIndex: customerReqs.pagination.page - 1,
      }));
    }
  }, [customerReqs]);

  const { mutate: deleteCustomerRequest, isPending: isDeleting } =
    useDeleteCustomerRequest();

  const triggerDeleteRequest = (request) => {
    setConfirmDeleteOpen(true);
    setRequestToDelete(request);
  };

  const handleConfirmDelete = useCallback(
    (customerRequestId) => {
      return () => {
        if (customerRequestId) {
          deleteCustomerRequest(customerRequestId, {
            onSuccess: (data) => {
              toast.custom(
                () => (
                  <Alert variant="mono" icon="success" close={false}>
                    <AlertIcon>
                      <RiCheckboxCircleFill />
                    </AlertIcon>
                    <AlertTitle>{data.message}</AlertTitle>
                  </Alert>
                ),
                { position: TOASTER_POSITION },
              );
              setConfirmDeleteOpen(false);
              setRequestToDelete(null);
              queryClient.invalidateQueries({
                queryKey: ['getCustomerRequests'],
              });
            },
            onError: (error) => {
              const errorMessage =
                error.response?.data?.message ||
                error.message ||
                'An unknown error occurred.';
              toast.custom(
                () => (
                  <Alert variant="mono" icon="error" close={false}>
                    <AlertIcon>
                      <RiErrorWarningFill />
                    </AlertIcon>
                    <AlertTitle>{errorMessage}</AlertTitle>
                  </Alert>
                ),
                { position: TOASTER_POSITION },
              );
            },
          });
        }
      };
    },
    [deleteCustomerRequest, queryClient],
  );

  const handleOpenAddModal = () => {
    setAddModalOpen(true);
  };

  const router = useRouter();

  const columns = useMemo(
    () => [
      {
        id: '_id',
        accessorKey: '_id',
        header: '#',
        size: 25,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">{row.index + 1}</span>
        ),
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'referenceId',
        accessorKey: 'referenceId',
        accessorFn: (row) => row.referenceId,
        header: () => 'Ref ID',
        size: 80,
        cell: (info) => (
          <span className="text-sm font-medium text-mono hover:text-primary-active">
            {info.getValue()}
          </span>
        ),
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'name',
        accessorKey: 'name',
        accessorFn: (row) => row.name,
        header: () => 'Name',
        size: 200,
        cell: (info) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {info.getValue()}
          </span>
        ),
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'number',
        accessorKey: 'number',
        accessorFn: (row) => row.phone,
        header: () => 'Number',
        size: 120,
        cell: (info) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {info.getValue()}
          </span>
        ),
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'requestType',
        accessorKey: 'requestType',
        accessorFn: (row) => row.type,
        header: () => 'Request Type',
        size: 130,
        cell: (info) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {info.getValue()}
          </span>
        ),
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        id: 'address',
        accessorKey: 'address',
        accessorFn: (row) => row.address,
        header: () => 'Address',
        size: 180,
        cell: (info) => {
          const address = info.getValue();
          if (typeof address === 'object' && address !== null) {
            return (
              <span className="text-sm font-medium text-mono hover:text-primary-active">
                {`${address.city || ''}, ${address.pincode || ''}`.trim()}
              </span>
            );
          }
          return (
            <span className="text-sm font-medium text-mono hover:text-primary-active">
              {address || ''}
            </span>
          );
        },
        sortUndefined: 'last',
        sortDescFirst: false,
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      {
        accessorKey: 'stage',
        id: 'stage',
        accessorFn: (row) => row.stage,
        header: 'Stage',
        size: 170,
        cell: ({ row }) => (
          <span className={`text-sm capitalize font-medium`}>
            {row.original.stage}
          </span>
        ),
        filterFn: (row, id, filterValues) => {
          if (!filterValues.length) return true;
          return filterValues.includes(row.original.status);
        },
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
      // {
      //   accessorKey: 'status',
      //   id: 'status',
      //   accessorFn: (row) => row.status,
      //   header: 'Status',
      //   size: 100,
      //   cell: ({ row }) => (
      //     <span
      //       className={`text-sm capitalize font-medium ${
      //         row.original.status === 'true'
      //           ? 'text-green-500'
      //           : 'text-red-500'
      //       }`}
      //     >
      //       {row.original.status ? 'Active' : 'Inactive'}
      //     </span>
      //   ),
      //   filterFn: (row, id, filterValues) => {
      //     if (!filterValues.length) return true;
      //     return filterValues.includes(row.original.status);
      //   },
      //   meta: {
      //     cellClassName: '',
      //     skeleton: <Skeleton className="h-4 w-full" />,
      //   },
      // },
      {
        id: 'actions',
        header: 'Actions',
        size: 120,
        cell: ({ row }) => (
          <>
            <Button
              size="sm"
              className="m-1 hover:text-primary"
              variant="outline"
              onClick={() => {
                router.push(`/request-management/generate/${row.original._id}`);
              }}
              title="Share"
            >
              <Share2 />
            </Button>
            <Button
              size="sm"
              className="m-1 hover:text-primary"
              variant="outline"
              onClick={() => {}}
              title="Edit"
            >
              <Pencil />
            </Button>
            <Button
              className="m-1 hover:text-primary"
              size="sm"
              variant="outline"
              onClick={() => triggerDeleteRequest(row.original)}
              title="Delete"
            >
              <Trash />
            </Button>
            <Button
              className="m-1 hover:text-primary"
              onClick={() => {
                router.push(`/request-management/${row.original._id}`);
              }}
              size="sm"
              variant="outline"
              title="View Details"
            >
              <Eye />
            </Button>
          </>
        ),
        meta: {
          cellClassName: '',
          skeleton: <Skeleton className="h-4 w-full" />,
        },
      },
    ],
    [],
  );

  const table = useReactTable({
    data: customerRequests,
    columns,
    pageCount: Math.ceil(
      (customerReqs?.pagination?.total || 0) / pagination.pageSize,
    ),
    getRowId: (row) => String(row._id),
    state: {
      pagination,
      rowSelection,
      globalFilter: searchQuery,
      columnFilters,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    onColumnFiltersChange: setColumnFilters,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
  });

  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery);
    const inputRef = useRef(null);
    const searchTimeoutRef = useRef(null);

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
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, [searchQuery]);

    const handleSearchChange = useCallback((value) => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current);
      }

      searchTimeoutRef.current = setTimeout(() => {
        setSearchQuery(value);
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      }, 500);
    }, []);

    const handleStatusChange = (checked, value) => {
      setSelectedStatuses((prev = []) => {
        const updatedStatuses = checked
          ? [...prev, value.toLowerCase()]
          : prev.filter((v) => v !== value.toLowerCase());
        setColumnFilters((prev) =>
          updatedStatuses.length
            ? [{ id: 'status', value: updatedStatuses }]
            : prev.filter((filter) => filter.id !== 'status'),
        );
        return updatedStatuses;
      });
      setPagination({ ...pagination, pageIndex: 0 });
    };

    const handleResetFilters = () => {
      setSearchQuery('');
      if (inputRef.current) {
        inputRef.current.value = '';
      }
      setSelectedStatuses([]);
      setColumnFilters([]);
      setPagination({ ...pagination, pageIndex: 0 });
    };

    // Cleanup timeout on unmount
    useEffect(() => {
      return () => {
        if (searchTimeoutRef.current) {
          clearTimeout(searchTimeoutRef.current);
        }
      };
    }, []);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search..."
                defaultValue={searchQuery}
                onChange={(e) => handleSearchChange(e.target.value)}
                disabled={isLoadingCustomerReqs}
                className="ps-9 w-64"
              />
              {searchQuery.length > 0 && (
                <Button
                  mode="icon"
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    if (inputRef.current) {
                      inputRef.current.value = '';
                    }
                    setSearchQuery('');
                  }}
                  disabled={isLoadingCustomerReqs || isFetchingCustomerReqs}
                >
                  <X />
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
            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3 bg-transparent"
              onClick={handleResetFilters}
              disabled={searchQuery === '' && selectedStatuses.length === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>
        <Button
          variant="primary"
          onClick={handleOpenAddModal}
          disabled={isLoadingCustomerReqs}
        >
          <Plus className="mr-2 h-4 w-4" />
          Add New Request
        </Button>
      </CardHeader>
    );
  };

  return (
    <>
      <DataGrid
        table={table}
        recordCount={customerReqs?.pagination?.total || 0}
        tableLayout={{
          cellBorder: true,
        }}
        isLoading={false}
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
        onConfirm={() => handleConfirmDelete(requestToDelete?._id)()}
        onCancel={() => {
          setConfirmDeleteOpen(false);
          setRequestToDelete(null);
        }}
        title="Delete Request?"
        description={`Are you sure you want to delete the request of "${requestToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        isLoading={isDeleting}
      />
      {addModalOpen && (
        <AddCustomerRequestModal
          onClose={() => setAddModalOpen(false)}
          onSuccess={() => {
            setAddModalOpen(false);
            queryClient.invalidateQueries({
              queryKey: ['getCustomerRequests'],
            });
          }}
        />
      )}
    </>
  );
};

export default ServiceProfilesList;