'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  useDeleteUser,
  useGetRoles,
  useGetUsers,
  useRefetchRoles,
} from '@/data/user-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  User,
  X,
} from 'lucide-react';
import { resolveFileUrl } from '@/lib/upload';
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
import AddOfficeUserDialog from './add-office-user-modal';
import EditOfficeUserDialog from './edit-office-user-modal';

const UserList = () => {
  const router = useRouter();
  const { user } = useAuth();

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-usermanagement-officeusers');
  const canDelete = permissions.includes('delete-usermanagement-officeusers');
  const isHyplap = user?.roleId?.slug === 'hyplap';

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [selectedRoles, setSelectedRoles] = useState([]);
  const [addUserModalOpen, setAddUserModalOpen] = useState(false);
  const [editUserModalOpen, setEditUserModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading } = useGetUsers({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
    roleFilters: selectedRoles,
  });

  const { data: rolesData } = useGetRoles();
  const refetchRoles = useRefetchRoles();
  const deleteUserMutation = useDeleteUser();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedUser(null);
    setAddUserModalOpen(true);
  };

  const handleOpenEditModal = (u) => {
    setSelectedUser(u);
    setEditUserModalOpen(true);
  };

  const handleCloseAddModal = () => {
    setAddUserModalOpen(false);
    setSelectedUser(null);
  };

  const handleCloseEditModal = () => {
    setEditUserModalOpen(false);
    setSelectedUser(null);
  };

  const handleOpenDeleteConfirm = (u) => {
    setUserToDelete(u);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    try {
      await deleteUserMutation.mutateAsync(userToDelete._id);
      setDeleteConfirmOpen(false);
      setUserToDelete(null);
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete user:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedStatuses([]);
    setSelectedRoles([]);
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };

  const handleRoleChange = (checked, value) => {
    setSelectedRoles((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((p) => ({ ...p, pageIndex: 0 }));
  };

  const formatStatus = (status) => (status ? 'Active' : 'Inactive');

  // Refetch roles when modal is open and window regains focus
  useEffect(() => {
    if (!addUserModalOpen && !editUserModalOpen) return;
    const handleFocus = () => refetchRoles();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [addUserModalOpen, editUserModalOpen, refetchRoles]);

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes(
      'update-usermanagement-officeusers',
    );
    const _canDelete = permissions.includes(
      'delete-usermanagement-officeusers',
    );

    const _showActionsCol = _canUpdate || _canDelete;

    const canActOnRow = (rowUserId) => isHyplap || user?._id !== rowUserId;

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
        id: 'profileImage',
        accessorKey: 'profileImage',
        header: 'Profile',
        size: 65,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={resolveFileUrl(row.original.profileImage) || undefined}
              alt={`${row.original.fullName}'s profile`}
              className="rounded-lg"
            />
            <AvatarFallback className="bg-gray-100 rounded-lg">
              <User className="h-5 w-5 text-gray-400" />
            </AvatarFallback>
          </Avatar>
        ),
        meta: { skeleton: <Skeleton className="h-10 w-10 rounded-lg" /> },
      },
      {
        id: 'fullName',
        accessorKey: 'fullName',
        header: 'Full Name',
        size: 150,
        cell: ({ row }) => (
          <span
            className="block max-w-[200px] truncate text-sm font-medium text-mono"
            title={row.original.fullName}
          >
            {row.original.fullName}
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
            {row.original.phone}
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
            {row.original.email}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-16" /> },
      },
      {
        id: 'roleName',
        accessorKey: 'roleId.name',
        header: 'Role',
        size: 100,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.roleId?.name || 'N/A'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-20" /> },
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
        size: 120,
        cell: ({ row }) => {
          const rowUserId = row.original._id;
          const canAct = canActOnRow(rowUserId);

          if (!canAct && !_canUpdate) return null;

          return (
            <div className="flex items-center space-x-2">
              {_canUpdate && canAct && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => router.push(`/office-users/edit/${rowUserId}`)}
                  title="View/Edit Permissions"
                  className="h-8 w-8 p-0"
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M17.5 11H6.5C4 11 2 9 2 6.5C2 4 4 2 6.5 2H17.5C20 2 22 4 22 6.5C22 9 20 11 17.5 11ZM15 6.5C15 7.9 16.1 9 17.5 9C18.9 9 20 7.9 20 6.5C20 5.1 18.9 4 17.5 4C16.1 4 15 5.1 15 6.5Z"
                      fill="currentColor"
                    />
                    <path
                      opacity="0.3"
                      d="M17.5 22H6.5C4 22 2 20 2 17.5C2 15 4 13 6.5 13H17.5C20 13 22 15 22 17.5C22 20 20 22 17.5 22ZM4 17.5C4 18.9 5.1 20 6.5 20C7.9 20 9 18.9 9 17.5C9 16.1 7.9 15 6.5 15C5.1 15 4 16.1 4 17.5Z"
                      fill="currentColor"
                    />
                  </svg>
                </Button>
              )}

              {_canUpdate && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenEditModal(row.original)}
                  className="h-8 w-8 p-0"
                  title="Edit User"
                >
                  <Pencil className="h-4 w-4" />
                </Button>
              )}

              {_canDelete && canAct && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleOpenDeleteConfirm(row.original)}
                  className="h-8 w-8 p-0"
                  title="Delete User"
                >
                  <Trash className="h-4 w-4" />
                </Button>
              )}
            </div>
          );
        },
        meta: { skeleton: <Skeleton className="h-8 w-24" /> },
      });
    }

    return base;
  }, [
    permissions,
    isHyplap,
    user?._id,
    pagination.pageIndex,
    pagination.pageSize,
  ]);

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
                placeholder="Search Users..."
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

            {/* Role filter */}
            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline">
                  <Filter />
                  Role
                  {selectedRoles.length > 0 && (
                    <Badge size="sm" appearance="stroke">
                      {selectedRoles.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-40 p-3" align="start">
                <div className="space-y-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Role Filter
                  </div>
                  {(rolesData?.roles || rolesData || []).map((role) => (
                    <div key={role._id} className="flex items-center gap-2.5">
                      <Checkbox
                        id={`role-${role._id}`}
                        checked={selectedRoles.includes(role._id)}
                        onCheckedChange={(checked) =>
                          handleRoleChange(checked === true, role._id)
                        }
                      />
                      <Label
                        htmlFor={`role-${role._id}`}
                        className="grow font-normal"
                      >
                        {role.name}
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
              disabled={
                searchQuery === '' &&
                selectedStatuses.length === 0 &&
                selectedRoles.length === 0
              }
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

      <AddOfficeUserDialog
        open={addUserModalOpen}
        onClose={handleCloseAddModal}
        resetFilters={handleResetFilters}
        roles={rolesData?.roles || rolesData || []}
      />

      {selectedUser && (
        <EditOfficeUserDialog
          open={editUserModalOpen}
          onClose={handleCloseEditModal}
          user={selectedUser}
          roles={rolesData?.roles || rolesData || []}
          resetFilters={handleResetFilters}
        />
      )}

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteUser}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setUserToDelete(null);
        }}
        title="Delete User"
        description={`Are you sure you want to delete "${userToDelete?.fullName}"?`}
        confirmText="Yes, Delete!"
        isLoading={deleteUserMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default UserList;
