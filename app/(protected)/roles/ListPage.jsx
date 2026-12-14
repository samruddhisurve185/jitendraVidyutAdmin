'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDeleteRole, useViewRoles } from '@/data/roles-api';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import {
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from '@tanstack/react-table';
import {
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { usePermission } from '@/hooks/use-permission';
import { PermissionGuard } from '@/components/common/permission-guard';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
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
import { Container } from '@/components/common/container';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import AddRoleModal from '@/components/forms/AddRoleFormModal';
import EditRoleFormModal from '@/components/forms/EditRoleFormModal';

const RoleManagement = () => {
  const router = useRouter();

  // ── RBAC ─────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-usermanagement-roles');
  const canDelete = permissions.includes('delete-usermanagement-roles');

  // ── State ─────────────────────────────────────────────────
  const [roles, setRoles] = useState([]);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [rowSelection, setRowSelection] = useState({});
  const [searchQuery, setSearchQuery] = useState('');
  const [inputValue, setInputValue] = useState('');
  const [selectedRoleStatuses, setSelectedRoleStatuses] = useState([]);
  const [selectedPanelAccesses, setSelectedPanelAccesses] = useState([]);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [selectedRole, setSelectedRole] = useState(null);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [roleToDelete, setRoleToDelete] = useState(null);

  const inputRef = useRef(null);

  // ── Data fetching ─────────────────────────────────────────
  const {
    data,
    isLoading: isLoadingRoles,
    isError,
    error,
    isFetching,
    refetch,
  } = useViewRoles({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedRoleStatuses,
    panelAccessFlag: selectedPanelAccesses,
  });

  const { mutate: deleteRole, isPending: isDeleting } = useDeleteRole();

  // ── Sync fetched data into local state ────────────────────
  useEffect(() => {
    if (data) {
      setRoles(data.data || []);
      setPagination({
        pageIndex: data.pagination.page - 1,
        pageSize: data.pagination.limit,
      });
    }
  }, [data]);

  // ── Error toast ───────────────────────────────────────────
  useEffect(() => {
    if (isError && error) {
      const message =
        error.response?.data?.message ||
        error.message ||
        'An unknown error occurred.';
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{message}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    }
  }, [isError, error]);

  // ── Debounced search ──────────────────────────────────────
  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        setSearchQuery(inputValue);
        setPagination((prev) => ({ ...prev, pageIndex: 0 }));
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [inputValue, searchQuery]);

  // Keep focus on search input after query changes
  useEffect(() => {
    inputRef.current?.focus();
  }, [searchQuery]);

  // ── Handlers ──────────────────────────────────────────────
  const triggerDeleteRole = (roleData) => {
    setRoleToDelete(roleData);
    setConfirmDeleteOpen(true);
  };

  const handleConfirmDelete = () => {
    if (roleToDelete?._id) {
      deleteRole(roleToDelete._id);
    }
    setRoleToDelete(null);
    setConfirmDeleteOpen(false);
    handleResetFilters();
  };

  const handleCloseEditModal = () => {
    setSelectedRole(null);
    setIsEditModalOpen(false);
  };

  const handleStatusChange = (checked, value) => {
    setSelectedRoleStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handlePanelAccessChange = (checked, value) => {
    setSelectedPanelAccesses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setInputValue('');
    setSelectedRoleStatuses([]);
    setSelectedPanelAccesses([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleOpenChange = (isOpen) => {
    setConfirmDeleteOpen(isOpen);
    if (!isOpen) setTimeout(() => setRoleToDelete(null), 200);
  };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate      = permissions.includes('update-usermanagement-roles');
    const _canDelete      = permissions.includes('delete-usermanagement-roles');
    const _showActionsCol = _canUpdate || _canDelete;

    const base = [
      {
        accessorKey: 'id',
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
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'name',
        accessorKey: 'name',
        accessorFn: (row) => row.name,
        header: 'Roles',
        size: 150,
        cell: (info) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {info.getValue()}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
        sortUndefined: 'last',
        sortDescFirst: false,
      },
      {
        id: 'status',
        accessorKey: 'status',
        accessorFn: (row) => row.status,
        header: 'Status',
        size: 60,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${
              row.original.status ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {row.original.status ? 'Active' : 'Inactive'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'panelAccessFlag',
        accessorKey: 'panelAccessFlag',
        accessorFn: (row) => row.panelAccessFlag,
        header: 'Has Panel Access',
        size: 60,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${
              row.original.panelAccessFlag ? 'text-green-500' : 'text-red-500'
            }`}
          >
            {row.original.panelAccessFlag ? 'Yes' : 'No'}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
      },
    ];

    if (_showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 50,
        cell: ({ row }) => (
          <div className="flex items-center gap-1">
            {_canUpdate && (
              <Button
                size="sm"
                variant="outline"
                className="hover:text-primary"
                onClick={() => router.push(`/roles/edit/${row.original._id}`)}
              >
                <Pencil className="h-4 w-4" />
              </Button>
            )}
            {_canDelete && (
              <Button
                size="sm"
                variant="outline"
                className="hover:text-primary"
                onClick={() => triggerDeleteRole(row.original)}
                disabled={isDeleting}
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-full" /> },
      });
    }

    return base;
  }, [permissions, isDeleting]); 

  const table = useReactTable({
    data: roles || [],
    columns,
    pageCount: data?.pagination?.totalPages || -1,
    manualPagination: true,
    getRowId: (row) => String(row._id),
    state: {
      pagination,
      rowSelection,
      globalFilter: searchQuery,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <PermissionGuard permission="view-usermanagement-roles" redirectTo="/permission-error">
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Roles Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Roles</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions />
        </Toolbar>
      </Container>

      <Container>
        <DataGrid
          table={table}
          recordCount={data?.pagination?.total || 0}
          tableLayout={{ cellBorder: true }}
          isLoading={isLoadingRoles}
        >
          <Card>
            <CardHeader>
              <CardHeading>
                <div className="flex items-center gap-2.5">
                  {/* Search */}
                  <div className="relative">
                    <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                    <Input
                      ref={inputRef}
                      placeholder="Search Roles..."
                      value={inputValue}
                      onChange={(e) => setInputValue(e.target.value)}
                      className="ps-9 w-64"
                    />
                    {inputValue && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => {
                          setInputValue('');
                          setSearchQuery('');
                        }}
                        disabled={isFetching}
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
                        {selectedRoleStatuses.length > 0 && (
                          <Badge size="sm" appearance="stroke">
                            {selectedRoleStatuses.length}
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
                              checked={selectedRoleStatuses.includes(status)}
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
                    </PopoverContent>
                  </Popover>

                  {/* Panel access filter */}
                  {/* <Popover>
                    <PopoverTrigger asChild>
                      <Button variant="outline">
                        <Filter className="h-4 w-4 mr-1" />
                        Panel Access
                        {selectedPanelAccesses.length > 0 && (
                          <Badge size="sm" appearance="stroke">
                            {selectedPanelAccesses.length}
                          </Badge>
                        )}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-40 p-3" align="start">
                      <div className="space-y-3">
                        <div className="text-xs font-medium text-muted-foreground">
                          Panel Access
                        </div>
                        {['Yes', 'No'].map((val) => (
                          <div key={val} className="flex items-center gap-2.5">
                            <Checkbox
                              id={`panelAccess-${val}`}
                              checked={selectedPanelAccesses.includes(val)}
                              onCheckedChange={(checked) =>
                                handlePanelAccessChange(checked === true, val)
                              }
                            />
                            <Label
                              htmlFor={`panelAccess-${val}`}
                              className="grow font-normal"
                            >
                              {val}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </PopoverContent>
                  </Popover> */}

                  {/* Reset */}
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-8 px-3"
                    onClick={handleResetFilters}
                    disabled={
                      searchQuery === '' &&
                      selectedRoleStatuses.length === 0 &&
                      selectedPanelAccesses.length === 0
                    }
                  >
                    <RotateCcw className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeading>

              {canAdd && (
                <Link href="/roles/add">
                  <Button variant="primary" disabled={isFetching}>
                    <Plus className="mr-2 h-4 w-4" />
                    Add New
                  </Button>
                </Link>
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
      </Container>

      <EditRoleFormModal
        isOpen={isEditModalOpen}
        onClose={handleCloseEditModal}
        roleData={selectedRole}
        isLoading={isFetching}
      />

      <AddRoleModal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
      />

      <ConfirmDismissDialog
        open={confirmDeleteOpen}
        onOpenChange={handleOpenChange}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDeleteOpen(false)}
        title="Delete Role"
        description={`Are you sure you want to delete the role "${roleToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        userCount={roleToDelete?.userCount || 0}
        canDelete={canDelete}
      />
    </PermissionGuard>
  );
};

export default RoleManagement;