'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useDeleteOwners,
  useGetOwners,
  useLogoutAllUsers,
} from '@/data/owner-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
import { useAuth } from '@/providers/auth-provider';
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
import AddOwnerDialog from './add-owner-modal';
import EditOwnerDialog from './edit-owner-modal';

const OwnerList = () => {
  const router = useRouter();
  const { user } = useAuth();

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-usermanagement-owners');
  const canDelete = permissions.includes('delete-usermanagement-owners');
  const isHyplap = user?.roleId?.slug === 'hyplap';

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [addOwnerModalOpen, setAddOwnerModalOpen] = useState(false);
  const [editOwnerModalOpen, setOwnerModalOpen] = useState(false);
  const [selectedOwner, setSelectedOwner] = useState(null);
  const [partnerOwner, setPartnerOwner] = useState(null);
  const [viewPartnersModalOpen, setViewPartnersModalOpen] = useState(false);
  const [currentPartners, setCurrentPartners] = useState([]);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [ownerToDelete, setOwnerToDelete] = useState(null);
  const [logoutConfirmOpen, setLogoutConfirmOpen] = useState(false);
  const [logoutType, setLogoutType] = useState('owner');

  // ── Data fetching ─────────────────────────────────────────
  const {
    data,
    isLoading,
    refetch: refetchOwners,
  } = useGetOwners({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const updateOwnerMutation = useDeleteOwners();
  const logoutAllUsersMutation = useLogoutAllUsers();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedOwner(null);
    setAddOwnerModalOpen(true);
  };

  const handleOpenEditModal = (owner) => {
    setSelectedOwner(owner);
    setOwnerModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setAddOwnerModalOpen(false);
    setSelectedOwner(null);
  };

  const handleCloseEditModal = () => {
    setOwnerModalOpen(false);
    setSelectedOwner(null);
  };

  const handleViewPartners = (owner) => {
    setCurrentPartners(owner.partners || []);
    setPartnerOwner(owner);
    setViewPartnersModalOpen(true);
  };

  const handleOpenDeleteConfirm = (owner) => {
    setOwnerToDelete(owner);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteOwner = async () => {
    if (!ownerToDelete) return;
    try {
      await updateOwnerMutation.mutateAsync(ownerToDelete._id);
      setDeleteConfirmOpen(false);
      setOwnerToDelete(null);
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete owner:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };

  const formatStatus = (status) => (status ? 'Active' : 'Inactive');

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes('update-usermanagement-owners');
    const _canDelete = permissions.includes('delete-usermanagement-owners');
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        header: '#',
        size: 40,
        cell: ({ row, table }) => {
          const { pageIndex, pageSize } = table.getState().pagination;
          return (
            <span className="text-sm font-medium text-mono">
              {pageIndex * pageSize + row.index + 1}
            </span>
          );
        },
        meta: { skeleton: <Skeleton className="h-4 w-8" /> },
      },
      {
        id: 'fullName',
        accessorKey: 'fullName',
        header: 'Full Name',
        size: 200,
        cell: ({ row }) => (
          <span
            className="block max-w-[200px] truncate text-sm font-medium text-mono"
            title={row.original.fullName}
          >
            {row.original.fullName?.trim() || '-'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-32" /> },
      },
      {
        id: 'phone',
        accessorKey: 'phone',
        header: 'Phone Number',
        size: 120,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.phone || '-'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-24" /> },
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
        size: 150,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono break-words">
            {row.original.email || '-'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-16" /> },
      },
      {
        id: 'gender',
        accessorKey: 'gender',
        header: 'Gender',
        size: 120,
        cell: ({ row }) => {
          const gender = row.original.gender;
          return (
            <span className="text-sm font-medium text-mono">
              {gender ? gender.charAt(0).toUpperCase() + gender.slice(1) : '-'}
            </span>
          );
        },
        meta: { skeleton: <Skeleton className="h-4 w-24" /> },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        size: 80,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${
              row.original.status ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {formatStatus(row.original.status)}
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
          <div className="flex items-center space-x-2">
            {_canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
                title="Edit Owner"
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
                title="Delete Owner"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-24" /> },
      });
    }

    return base;
  }, [permissions, pagination.pageIndex, pagination.pageSize]);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: data?.formattedOwners || [],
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
      const t = setTimeout(() => {
        if (inputValue !== searchQuery) {
          setSearchQuery(inputValue);
          setPagination((p) => ({ ...p, pageIndex: 0 }));
        }
      }, 500);
      return () => clearTimeout(t);
    }, [inputValue, searchQuery]);

    useEffect(() => {
      inputRef.current?.focus();
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Owners..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
              />
              {inputValue && (
                <Button
                  mode="icon"
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setSearchQuery('');
                    setInputValue('');
                  }}
                >
                  <X />
                </Button>
              )}
            </div>

            {/* Status filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter className="h-4 w-4 mr-1" />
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
              </PopoverContent>
            </Popover>

            {/* Reset */}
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

        <div className="flex items-center gap-2">
          {/* Add New */}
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

          {/* Logout All */}
          {isHyplap && (
            <Button
              variant="destructive"
              size="sm"
              disabled={isLoading}
              onClick={() => {
                setLogoutType('owner');
                setLogoutConfirmOpen(true);
              }}
            >
              Logout All Owners
            </Button>
          )}
        </div>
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

      <AddOwnerDialog
        open={addOwnerModalOpen}
        onClose={handleCloseAddModal}
        resetFilters={handleResetFilters}
      />

      {selectedOwner && (
        <EditOwnerDialog
          open={editOwnerModalOpen}
          onClose={handleCloseEditModal}
          owner={selectedOwner}
          resetFilters={handleResetFilters}
        />
      )}

      {/* Partners View Modal */}
      <Dialog
        open={viewPartnersModalOpen}
        onOpenChange={setViewPartnersModalOpen}
      >
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Partners</DialogTitle>
          </DialogHeader>
          <div className="p-4 bg-gray-50 rounded-lg">
            {currentPartners.length > 0 ? (
              <ul className="text-sm list-disc list-inside space-y-1">
                {currentPartners.map((partner, index) => (
                  <li key={index}>{partner.displayName}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-center">
                {partnerOwner?.fullName} has no partners yet.
              </p>
            )}
          </div>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Close</Button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteOwner}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setOwnerToDelete(null);
        }}
        title="Delete Owner"
        description={`Are you sure you want to delete "${ownerToDelete?.fullName}"?`}
        confirmText="Yes, Delete!"
        isLoading={updateOwnerMutation.isPending}
        canDelete={canDelete}
      />

      {/* Logout All Confirmation */}
      <ConfirmDismissDialog
        open={logoutConfirmOpen}
        onOpenChange={setLogoutConfirmOpen}
        title="Logout All Owners"
        description="This will immediately log out all owners from all devices. Are you sure?"
        confirmText="Yes, Logout"
        isLoading={logoutAllUsersMutation.isPending}
        onConfirm={async () => {
          try {
            await logoutAllUsersMutation.mutateAsync({ type: logoutType });
            setLogoutConfirmOpen(false);
          } catch (err) {
            console.error('Logout failed:', err);
          }
        }}
        onCancel={() => setLogoutConfirmOpen(false)}
      />
    </>
  );
};

export default OwnerList;
