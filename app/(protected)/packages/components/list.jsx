'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { deletePackage, fetchPackages } from '@/data/package-api';
import { usePermission } from '@/hooks/use-permission';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  Calendar,
  Filter,
  Image,
  Layers,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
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

const PackageListTable = () => {
  const router = useRouter();
  const inputRef = useRef(null);

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd    = permissions.includes('add-generalmanagement-packages');
  const canDelete = permissions.includes('delete-generalmanagement-packages');

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [totalCount, setTotalCount] = useState(0);
  const [packages, setPackages] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isDeleting, setIsDeleting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [packageToDelete, setPackageToDelete] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [viewServicesModalOpen, setViewServicesModalOpen] = useState(false);
  const [currentServices, setCurrentServices] = useState([]);
  const [viewTenuresModalOpen, setViewTenuresModalOpen] = useState(false);
  const [currentTenures, setCurrentTenures] = useState([]);

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate      = permissions.includes('update-generalmanagement-packages');
    const _canDelete      = permissions.includes('delete-generalmanagement-packages');
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        id: '_id',
        accessorKey: '_id',
        header: '#',
        size: 45,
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
        id: 'image',
        accessorKey: 'image',
        header: 'Image',
        size: 60,
        cell: ({ row }) => {
          const imageUrl = `${row.original.image}`;
          return (
            <Avatar className="h-9 w-9 rounded-lg">
              <AvatarImage
                style={{ objectFit: 'cover' }}
                src={imageUrl}
                alt={row.original.name}
                className="rounded-lg"
              />
              <AvatarFallback className="bg-gray-100 rounded-lg">
                <Image className="h-4 w-4 text-gray-400" />
              </AvatarFallback>
            </Avatar>
          );
        },
        meta: { skeleton: <Skeleton className="h-9 w-9 rounded-lg" /> },
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        size: 150,
        cell: (info) => (
          <span
            className="block max-w-[150px] truncate text-sm font-medium text-mono"
            title={info.getValue()}
          >
            {info.getValue()}
          </span>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'rank',
        accessorKey: 'ranking',
        header: 'Rank',
        size: 60,
        cell: (info) => (
          <span className="text-sm font-medium text-mono">{info.getValue()}</span>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'studioCommissionPercent',
        accessorKey: 'studioCommission',
        header: 'Studio %',
        size: 90,
        cell: (info) => (
          <span className="text-sm font-medium text-mono">{info.getValue()}</span>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'freelancerCommissionPercent',
        accessorKey: 'freelancerCommission',
        header: 'Freelancer %',
        size: 100,
        cell: (info) => (
          <span className="text-sm font-medium text-mono">{info.getValue()}</span>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'freeTrialDuration',
        accessorKey: 'freeTrialDuration',
        header: 'Trial (Days)',
        size: 90,
        cell: (info) => (
          <span className="text-sm font-medium text-mono">{info.getValue()}</span>
        ),
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'services',
        accessorKey: 'services',
        header: 'Services',
        size: 75,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewServices(row.original.services)}
            className="h-8 w-8 p-0"
          >
            <Layers className="h-4 w-4" />
          </Button>
        ),
      },
      {
        id: 'tenures',
        accessorKey: 'tenures',
        header: 'Tenures',
        size: 75,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewTenures(row.original.tenures)}
            className="h-8 w-8 p-0"
          >
            <Calendar className="h-4 w-4" />
          </Button>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-8" /> },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: () => 'Status',
        size: 80,
        cell: (info) => {
          const isActive = info.getValue();
          return (
            <span
              className={`text-sm font-medium ${
                isActive ? 'text-green-500' : 'text-red-500'
              }`}
            >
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
        size: 90,
        cell: ({ row }) => (
          <div className="flex gap-1">
            {_canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => router.push(`/packages/${row.original._id}/edit`)}
                title="Edit Package"
              >
                <Pencil />
              </Button>
            )}
            {_canDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => triggerDeletePackage(row.original)}
                title="Delete Package"
              >
                <Trash />
              </Button>
            )}
          </div>
        ),
      });
    }

    return base;
  }, [permissions, router]);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: packages,
    columns,
    pageCount: Math.ceil(totalCount / pagination.pageSize),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    manualPagination: true,
    manualFiltering: true,
  });

  // ── Data fetching ─────────────────────────────────────────
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const response = await fetchPackages({
        page: pagination.pageIndex + 1,
        limit: pagination.pageSize,
        search: searchQuery,
        statusFilters: selectedStatuses,
      });
      setPackages(response.packages || []);
      setTotalCount(response.pagination?.total || 0);
    } catch (error) {
      console.error('Fetch error:', error);
    } finally {
      setIsLoading(false);
    }
  }, [pagination.pageIndex, pagination.pageSize, searchQuery, selectedStatuses]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // ── Handlers ──────────────────────────────────────────────
  const triggerDeletePackage = (pkg) => {
    setPackageToDelete(pkg);
    setConfirmDeleteOpen(true);
  };

  const handleViewServices = (services) => {
    setCurrentServices(services);
    setViewServicesModalOpen(true);
  };

  const handleViewTenures = (tenures) => {
    setCurrentTenures(tenures);
    setViewTenuresModalOpen(true);
  };

  const handleConfirmDelete = useCallback(async () => {
    if (!packageToDelete) return;
    setIsDeleting(true);
    try {
      await deletePackage(packageToDelete._id);
      setPackages((prev) => prev.filter((p) => p._id !== packageToDelete._id));
    } catch (error) {
      console.error('Delete error:', error);
    } finally {
      setIsDeleting(false);
      setConfirmDeleteOpen(false);
      setPackageToDelete(null);
      handleResetFilters();
    }
  }, [packageToDelete]);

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
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
    if (inputRef.current) {
      inputRef.current.value = '';
      inputRef.current.focus();
    }
  };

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
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Packages..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="ps-9 w-64"
              />
              {inputValue.length > 0 && (
                <Button
                  mode="icon"
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => setInputValue('')}
                >
                  <X />
                </Button>
              )}
            </div>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter /> Status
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

        {canAdd && (
          <Link href="/packages/add">
            <Button variant="primary">
              <Plus className="mr-2 h-4 w-4" /> Add New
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

      {/* Services View Modal */}
      <Dialog open={viewServicesModalOpen} onOpenChange={setViewServicesModalOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Services</DialogTitle>
          </DialogHeader>
          <div className="p-4 bg-gray-50 rounded-lg">
            {currentServices.length > 0 ? (
              <ul className="text-sm list-disc list-inside space-y-1">
                {currentServices.map((service, index) => (
                  <li key={index}>
                    {typeof service === 'object' ? service.name : service}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-center">No Services Selected</p>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Tenure View Modal */}
      <Dialog open={viewTenuresModalOpen} onOpenChange={setViewTenuresModalOpen}>
        <DialogContent className="sm:max-w-[900px]">
          <DialogHeader>
            <DialogTitle>Tenures</DialogTitle>
          </DialogHeader>
          <div className="overflow-x-auto p-2">
            {currentTenures.length > 0 ? (
              <table className="min-w-full border border-gray-200 rounded-lg text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border px-2 py-1 text-left">Duration (days)</th>
                    <th className="border px-2 py-1 text-left">Studio Price</th>
                    <th className="border px-2 py-1 text-left">Studio Discount Price</th>
                    <th className="border px-2 py-1 text-left">Studio Min Price Cap</th>
                    <th className="border px-2 py-1 text-left">Freelancer Price</th>
                    <th className="border px-2 py-1 text-left">Freelancer Discount Price</th>
                    <th className="border px-2 py-1 text-left">Freelancer Min Price Cap</th>
                  </tr>
                </thead>
                <tbody>
                  {currentTenures.map((tenure, index) => (
                    <tr key={index} className="even:bg-gray-50">
                      <td className="border px-2 py-1">{tenure.duration}</td>
                      <td className="border px-2 py-1">₹{tenure.mrpStudio}</td>
                      <td className="border px-2 py-1">₹{tenure.discountPriceStudio}</td>
                      <td className="border px-2 py-1">₹{tenure.minPriceCapStudio}</td>
                      <td className="border px-2 py-1">₹{tenure.mrpFreelancer}</td>
                      <td className="border px-2 py-1">₹{tenure.discountPriceFreelancer}</td>
                      <td className="border px-2 py-1">₹{tenure.minPriceCapFreelancer}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p className="text-sm">No Tenures Available</p>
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
        open={confirmDeleteOpen}
        onOpenChange={setConfirmDeleteOpen}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmDeleteOpen(false);
          setPackageToDelete(null);
        }}
        title="Delete Package"
        description={`Are you sure you want to delete "${packageToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        isLoading={isDeleting}
        canDelete={canDelete}
      />
    </>
  );
};

export default PackageListTable;