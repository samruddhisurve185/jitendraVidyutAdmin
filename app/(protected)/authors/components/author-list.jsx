'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteAuthor, useGetAuthors } from '@/data/author-api';
import { resolveFileUrl } from '@/lib/upload';
import { RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Image,
  Info,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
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
import AuthorFormModal from './author-modal';

const AuthorList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [authorToDelete, setAuthorToDelete] = useState(null);

  // View Bio Modal states
  const [viewBioModalOpen, setViewBioModalOpen] = useState(false);
  const [currentBio, setCurrentBio] = useState('');

  const { data, isLoading, isError, error } = useGetAuthors({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
  });

  const { hasPermission } = usePermission();
  const canCreate = hasPermission('add-contentmanagement-authors');
  const canUpdate = hasPermission('update-contentmanagement-authors');
  const canDelete = hasPermission('delete-contentmanagement-authors');

  const deleteMutation = useDeleteAuthor();

  const handleOpenAddModal = () => {
    setSelectedCategory(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenEditModal = (author) => {
    setSelectedCategory(author);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedCategory(null);
  };

  const handleOpenDeleteConfirm = (author) => {
    setAuthorToDelete(author);
    setDeleteConfirmOpen(true);
  };

  // Handle opening the view bio modal
  const handleViewAnswer = (bio) => {
    setCurrentBio(bio);
    setViewBioModalOpen(true);
  };

  const handleDeleteAuthor = async () => {
    if (!authorToDelete) return;
    try {
      await deleteMutation.mutateAsync(authorToDelete._id);
      setDeleteConfirmOpen(false);
      setAuthorToDelete(null);
    } catch (error) {
      console.error('Failed to delete author:', error);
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
        cell: ({ row }) => {
          const rowIndex = row.index;
          return (
            <span className="text-sm font-medium text-mono">
              {rowIndex + 1 + pagination.pageIndex * pagination.pageSize}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
        },
      },
      {
        id: 'image',
        accessorKey: 'image',
        header: 'Profile Image',
        size: 65,
        cell: ({ row }) => {
          return (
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
          );
        },
        meta: {
          skeleton: <Skeleton className="h-10 w-10 rounded-lg" />,
        },
      },
      {
        id: 'name',
        header: 'Name',
        size: 230,
        cell: ({ row }) => {
          const salutation = row.original.salutation || '';
          const fullName = [salutation, row.original.name || '']
            .filter(Boolean)
            .join(' ')
            .trim();

          return (
            <span className="text-sm font-medium text-mono break-words text-wrap hover:text-primary-active">
              {fullName || '-'}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'designation',
        header: 'Designation',
        size: 180,
        cell: ({ row }) => (
          <span className="text-sm">{row.original.designation || '-'}</span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />,
        },
      },
      {
        id: 'bio',
        accessorKey: 'bio',
        header: 'Bio',
        size: 50,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewAnswer(row.original.bio)}
            className="h-8 w-8 p-0"
          >
            <Info className="h-4 w-4" />
          </Button>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-8" />,
        },
      },
      // {
      //   id: 'actions',
      //   header: 'Actions',
      //   size: 100,
      //   cell: ({ row }) => (
      //     <div className="flex space-x-2">
      //       <Button
      //         size="sm"
      //         variant="outline"
      //         onClick={() => handleOpenEditModal(row.original)}
      //         className="h-8 w-8 p-0"
      //       >
      //         <Pencil className="h-4 w-4" />
      //       </Button>
      //       <Button
      //         size="sm"
      //         variant="outline"
      //         onClick={() => handleOpenDeleteConfirm(row.original)}
      //         className="h-8 w-8 p-0"
      //       >
      //         <Trash className="h-4 w-4" />
      //       </Button>
      //     </div>
      //   ),
      //   meta: {
      //     skeleton: <Skeleton className="h-8 w-20" />,
      //   },
      // },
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
                placeholder="Search Authors..."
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
        <AlertTitle>Error loading author</AlertTitle>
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

      <AuthorFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        author={selectedCategory}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      {/* View Bio Modal */}
      <Dialog open={viewBioModalOpen} onOpenChange={setViewBioModalOpen}>
        <DialogContent className="sm:max-w-[670px] max-h-[60vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Author Bio</DialogTitle>
          </DialogHeader>

          {currentBio ? (
            <div
              className="note-editable max-h-[60vh] overflow-y-auto rounded-lg border bg-gray-50 p-4 text-sm leading-relaxed text-foreground [&_h1]:text-2xl [&_h1]:font-bold [&_h1]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold [&_h2]:mb-2 [&_h3]:text-lg [&_h3]:font-semibold [&_h3]:mb-1.5 [&_p]:mb-2 [&_a]:text-primary [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-3 [&_blockquote]:italic [&_blockquote]:my-2 [&_ul]:my-2 [&_ol]:my-2"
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
        onConfirm={handleDeleteAuthor}
        title="Delete Author"
        description={`Are you sure you want to delete "${authorToDelete?.name}"?`}
        confirmText="Yes, Delete"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default AuthorList;
