'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteDocument, useGetDocuments } from '@/data/documents-api';
import { resolveFileUrl } from '@/lib/upload';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  FileText,
  Filter,
  Image,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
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
import { COMPANY_DOCUMENT_TYPES } from '../schemas/documentsSchema';
import DocumentFormModal from './documents-modal';

const formatDisplayDate = (value) => {
  if (!value) return '-';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '-';
  return parsed.toLocaleDateString('en-US', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

const getTypeLabel = (value) => {
  const match = COMPANY_DOCUMENT_TYPES.find((item) => item.value === value);
  return match ? match.label : value || '-';
};

const getFirstCoverImage = (row) => {
  const files = Array.isArray(row?.documentFiles) ? row.documentFiles : [];
  const withImage = files.find((item) => item?.image);
  return withImage ? withImage : null;
};

const DocumentList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-websitemanagement-companydocuments');
  const canUpdate = permissions.includes(
    'update-websitemanagement-companydocuments',
  );
  const canDelete = permissions.includes(
    'delete-websitemanagement-companydocuments',
  );

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTypes, setSelectedTypes] = useState([]);
  const [documentModalOpen, setDocumentModalOpen] = useState(false);
  const [documentModalMode, setDocumentModalMode] = useState('add');
  const [selectedDocument, setSelectedDocument] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data, isLoading } = useGetDocuments({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    typeFilters: selectedTypes,
  });

  const deleteDocumentMutation = useDeleteDocument();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedDocument(null);
    setDocumentModalMode('add');
    setDocumentModalOpen(true);
  };

  const handleOpenEditModal = (document) => {
    setSelectedDocument(document);
    setDocumentModalMode('edit');
    setDocumentModalOpen(true);
  };

  const handleCloseDocumentModal = () => {
    setDocumentModalOpen(false);
    setSelectedDocument(null);
  };

  const handleOpenDeleteConfirm = (document) => {
    setDocumentToDelete(document);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteDocument = async () => {
    if (!documentToDelete) return;
    try {
      await deleteDocumentMutation.mutateAsync(documentToDelete._id);
      setDeleteConfirmOpen(false);
      setDocumentToDelete(null);
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete company document:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedTypes([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleTypeChange = (checked, value) => {
    setSelectedTypes((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const showActionsCol = canUpdate || canDelete;

    const base = [
      {
        header: '#',
        size: 50,
        cell: ({ row, table }) => (
          <span className="text-sm font-medium text-mono">
            {table.getSortedRowModel().rows.indexOf(row) +
              1 +
              pagination.pageIndex * pagination.pageSize}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'image',
        header: 'Image',
        size: 70,
        cell: ({ row }) => {
          const cover = getFirstCoverImage(row.original);
          return (
            <Avatar className="h-10 w-10 rounded-lg">
              <AvatarImage
                style={{ objectFit: 'cover' }}
                src={resolveFileUrl(cover?.image) || undefined}
                alt={cover?.imageAlt || row.original.name}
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
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'name',
        header: 'Name',
        size: 190,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-40" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'type',
        header: 'Type',
        size: 130,
        cell: ({ row }) => (
          <Badge variant="outline" className="capitalize">
            {getTypeLabel(row.original.type)}
          </Badge>
        ),
        meta: {
          skeleton: <Skeleton className="h-5 w-24" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'documentFiles',
        header: 'Files',
        size: 140,
        cell: ({ row }) => {
          const rows = Array.isArray(row.original.documentFiles)
            ? row.original.documentFiles
            : [];
          // const fileCount = rows.filter((item) => item?.filePath).length;
          // const imageCount = rows.filter((item) => item?.image).length;
          const firstFile = rows.find((item) => item?.filePath)?.filePath;

          return (
            <div className="flex flex-col gap-1 text-xs">
              {/* <span className="font-medium text-mono">
                {fileCount} {fileCount === 1 ? 'File' : 'Files'} · {imageCount}{' '}
                {imageCount === 1 ? 'Image' : 'Images'}
              </span> */}
              {firstFile ? (
                <a
                  href={resolveFileUrl(firstFile) || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-primary hover:underline"
                >
                  <FileText className="h-3 w-3" />
                  View File
                </a>
              ) : (
                <span className="text-muted-foreground">-</span>
              )}
            </div>
          );
        },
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
        accessorKey: 'date',
        header: 'Date',
        size: 120,
        cell: ({ row }) => (
          <span className="text-sm text-mono">
            {formatDisplayDate(row.original.date)}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-24" />,
          cellClassName: 'border-r',
        },
      },
    ];

    if (showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex space-x-2">
            {canUpdate && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenEditModal(row.original)}
                className="h-8 w-8 p-0"
                title="Edit Company Document"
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
                title="Delete Company Document"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-20" /> },
      });
    }

    return base;
  }, [canUpdate, canDelete, pagination.pageIndex, pagination.pageSize]);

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

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search Company Documents..."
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
                  Type
                  {selectedTypes.length > 0 && (
                    <Badge size="sm" className="ml-1">
                      {selectedTypes.length}
                    </Badge>
                  )}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-48 p-3" align="start">
                <div className="space-y-3">
                  <div className="text-xs font-medium text-muted-foreground">
                    Type Filters
                  </div>
                  {COMPANY_DOCUMENT_TYPES.map((item) => (
                    <div key={item.value} className="flex items-center gap-2.5">
                      <Checkbox
                        id={`type-${item.value}`}
                        checked={selectedTypes.includes(item.value)}
                        onCheckedChange={(checked) =>
                          handleTypeChange(checked, item.value)
                        }
                      />
                      <Label
                        htmlFor={`type-${item.value}`}
                        className="grow font-normal cursor-pointer"
                      >
                        {item.label}
                      </Label>
                    </div>
                  ))}
                </div>
              </PopoverContent>
            </Popover>

            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleResetFilters}
              disabled={searchQuery === '' && selectedTypes.length === 0}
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

      <DocumentFormModal
        open={documentModalOpen}
        onClose={handleCloseDocumentModal}
        document={selectedDocument}
        mode={documentModalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteDocument}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setDocumentToDelete(null);
        }}
        title="Delete Company Document"
        description={`Are you sure you want to delete "${documentToDelete?.name}"?`}
        confirmText="Yes, Delete!"
        cancelText="Cancel"
        isLoading={deleteDocumentMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default DocumentList;
