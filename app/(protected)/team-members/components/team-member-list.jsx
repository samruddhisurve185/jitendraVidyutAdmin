'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteTeamMember, useGetTeamMembers } from '@/data/team-member-api';
import { RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  ExternalLink,
  Image,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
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
import { Button } from '@/components/ui/button';
import {
  Card,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
} from '@/components/ui/card';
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
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import TeamMemberFormModal from './team-member-modal';

const TeamMemberList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedMember, setSelectedMember] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [memberToDelete, setMemberToDelete] = useState(null);

  // View Bio Modal states
  const [viewBioModalOpen, setViewBioModalOpen] = useState(false);
  const [currentBio, setCurrentBio] = useState('');

  const { data, isLoading, isError, error } = useGetTeamMembers({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
  });

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-websitemanagement-teammembers');
  const canUpdate = hasPermission('update-websitemanagement-teammembers');
  const canDelete = hasPermission('delete-websitemanagement-teammembers');

  const deleteMutation = useDeleteTeamMember();

  const handleOpenAddModal = () => {
    setSelectedMember(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (member) => {
    setSelectedMember(member);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedMember(null);
  };

  const handleOpenDeleteConfirm = (member) => {
    setMemberToDelete(member);
    setDeleteConfirmOpen(true);
  };

  const handleViewBio = (bio) => {
    setCurrentBio(bio);
    setViewBioModalOpen(true);
  };

  const handleDeleteTeamMember = async () => {
    if (!memberToDelete) return;
    try {
      await deleteMutation.mutateAsync(memberToDelete._id);
      setDeleteConfirmOpen(false);
      setMemberToDelete(null);
    } catch (error) {
      console.error('Failed to delete team member:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const columns = useMemo(() => {
    const baseColumns = [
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
        id: 'image',
        accessorKey: 'image',
        header: 'Profile Image',
        size: 65,
        cell: ({ row }) => (
          <Avatar className="h-10 w-10 rounded-lg">
            <AvatarImage
              style={{ objectFit: 'cover' }}
              src={resolveFileUrl(row.original.image) || undefined}
              alt={row.original.imageAlt || row.original.name}
              className="rounded-lg"
            />
            <AvatarFallback className="bg-gray-100 rounded-lg">
              <Image className="h-5 w-5 text-gray-400" />
            </AvatarFallback>
          </Avatar>
        ),
        meta: {
          skeleton: <Skeleton className="h-10 w-10 rounded-lg" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'contactDetails',
        header: 'Contact Details',
        size: 260,
        cell: ({ row }) => {
          const salutation = row.original.salutation || '';
          const fullName = [salutation, row.original.name || '']
            .filter(Boolean)
            .join(' ')
            .trim();
          const email = row.original.email?.trim() || '';
          const phone = row.original.phone?.trim() || '';

          return (
            <div className="flex flex-col gap-1.5 py-1">
              <span className="text-sm font-semibold text-mono">
                {fullName || '-'}
              </span>
              {email || phone ? (
                <>
                  {email && (
                    <span className="text-sm text-muted-foreground break-all">
                      {email}
                    </span>
                  )}
                  {phone && (
                    <span className="text-sm text-muted-foreground">
                      {phone}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-sm text-muted-foreground">-</span>
              )}
            </div>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-14 w-48" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'designation',
        header: 'Designation',
        size: 150,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.designation || '-'}</span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-28" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'enrollNumber',
        header: 'Enroll Number',
        size: 140,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.enrollNumber || '-'}</span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-24" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'sequence',
        header: 'Sequence',
        size: 90,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.sequence}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-12" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'bio',
        accessorKey: 'bio',
        header: 'Bio',
        size: 60,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewBio(row.original.bio)}
            className="h-8 w-8 p-0"
            title="View Bio"
          >
            <Info className="h-4 w-4" />
          </Button>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-8" />,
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
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
                title="Edit Team Member"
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
                title="Delete Team Member"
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
  }, [pagination.pageIndex, pagination.pageSize, canUpdate, canDelete]);

  const tableData = useMemo(() => data?.data || [], [data?.data]);

  const table = useReactTable({
    data: tableData,
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => row._id?.toString(),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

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
      if (inputRef.current) inputRef.current.focus();
    }, [searchQuery]);

    useEffect(() => {
      setInputValue(searchQuery);
    }, [searchQuery]);

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Team Members..."
                noAutoCapitalize
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
                className="ps-9 w-64"
              />
              {inputValue && (
                <Button
                  variant="ghost"
                  className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                  onClick={() => {
                    setSearchQuery('');
                    setInputValue('');
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={!searchQuery}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>
        {canCreate && (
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

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>Error loading team members</AlertTitle>
        <AlertDescription>
          {error?.message || 'Something went wrong'}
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

      <TeamMemberFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        teamMember={selectedMember}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      {/* View Bio Modal */}
      <Dialog open={viewBioModalOpen} onOpenChange={setViewBioModalOpen}>
        <DialogContent className="sm:max-w-[670px] max-h-[60vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Team Member Bio</DialogTitle>
          </DialogHeader>

          {currentBio ? (
            <div
              className="max-h-[60vh] overflow-y-auto rounded-lg bg-gray-50 p-4"
              dangerouslySetInnerHTML={{ __html: currentBio }}
            />
          ) : (
            <div className="p-4 text-center text-gray-500">Bio Not Found</div>
          )}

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
        onConfirm={handleDeleteTeamMember}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setMemberToDelete(null);
        }}
        title="Delete Team Member"
        description={`Are you sure you want to delete "${memberToDelete?.name}"?`}
        confirmText="Yes, Delete"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default TeamMemberList;
