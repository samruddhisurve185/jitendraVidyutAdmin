'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteFaq, useGetFaqs } from '@/data/faq-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Eye,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
import { usePermission } from '@/hooks/use-permission';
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
import FaqFormModal from './faq-modal';

const FaqList = () => {
  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-contentmanagement-faqs');
  const canDelete = permissions.includes('delete-contentmanagement-faqs');

  // ── State ─────────────────────────────────────────────────
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [faqModalOpen, setFaqModalOpen] = useState(false);
  const [faqModalMode, setFaqModalMode] = useState('add');
  const [selectedFaq, setSelectedFaq] = useState(null);
  const [viewAnswerModalOpen, setViewAnswerModalOpen] = useState(false);
  const [currentAnswer, setCurrentAnswer] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [faqToDelete, setFaqToDelete] = useState(null);

  // ── Data fetching ─────────────────────────────────────────
  const { data: faqData, isLoading: isFaqLoading } = useGetFaqs({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  });

  const deleteFaqMutation = useDeleteFaq();

  // ── Handlers ──────────────────────────────────────────────
  const handleOpenAddModal = () => {
    setSelectedFaq(null);
    setFaqModalMode('add');
    setFaqModalOpen(true);
  };

  const handleOpenEditModal = (faq) => {
    setSelectedFaq(faq);
    setFaqModalMode('edit');
    setFaqModalOpen(true);
  };

  const handleCloseFaqModal = () => {
    setFaqModalOpen(false);
    setSelectedFaq(null);
  };

  const handleViewAnswer = (answer) => {
    setCurrentAnswer(answer);
    setViewAnswerModalOpen(true);
  };

  const handleOpenDeleteConfirm = (faq) => {
    setFaqToDelete(faq);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteFaq = async () => {
    if (!faqToDelete) return;
    try {
      await deleteFaqMutation.mutateAsync(faqToDelete._id);
      setDeleteConfirmOpen(false);
      setFaqToDelete(null);
      handleResetFilters();
    } catch (error) {
      console.error('Failed to delete FAQ:', error);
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

  const getFaqType = (faq) => {
    const type = faq.type?.toLowerCase();
    return ['home', 'general', 'service', 'blog'].includes(type)
      ? type
      : faq.isGeneral
        ? 'general'
        : 'home';
  };

  const formatFaqType = (type) => type.charAt(0).toUpperCase() + type.slice(1);

  // ── Columns ───────────────────────────────────────────────
  const columns = useMemo(() => {
    const _canUpdate = permissions.includes('update-contentmanagement-faqs');
    const _canDelete = permissions.includes('delete-contentmanagement-faqs');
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
        id: 'question',
        accessorKey: 'question',
        header: 'Question',
        size: 250,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-3 text-ellipsis overflow-hidden hover:text-primary-active">
            {row.original.question}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-48" /> },
      },
      {
        id: 'answer',
        accessorKey: 'answer',
        header: 'Answer',
        size: 80,
        cell: ({ row }) => (
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleViewAnswer(row.original.answer)}
            className="h-8 w-8 p-0"
          >
            <Eye className="h-4 w-4" />
          </Button>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-8" /> },
      },
      {
        id: 'type',
        accessorKey: 'type',
        header: 'Type',
        size: 100,
        cell: ({ row }) => {
          const type = getFaqType(row.original);
          return (
            <span className="text-sm font-medium text-mono">
              {formatFaqType(type)}
            </span>
          );
        },
        meta: { skeleton: <Skeleton className="h-4 w-16" /> },
      },
      {
        id: 'sequence',
        accessorKey: 'sequence',
        header: 'Sequence',
        size: 80,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.sequence}
          </span>
        ),
        meta: { skeleton: <Skeleton className="h-4 w-12" /> },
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
                title="Edit FAQ"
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
                title="Delete FAQ"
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
  }, [permissions, pagination.pageIndex, pagination.pageSize]);

  // ── Table ─────────────────────────────────────────────────
  const table = useReactTable({
    data: faqData?.faqs || [],
    columns,
    pageCount: Math.ceil(
      (faqData?.pagination?.total || 0) / pagination.pageSize,
    ),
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
                placeholder="Search FAQ's..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isFaqLoading}
                className="ps-9 w-64"
                noAutoCapitalize
              />
              {inputValue.length > 0 && (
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
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={searchQuery === '' && selectedStatuses.length === 0}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
          </div>
        </CardHeading>

        {canAdd && (
          <Button
            variant="primary"
            onClick={handleOpenAddModal}
            disabled={isFaqLoading}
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
        recordCount={faqData?.pagination?.total || 0}
        isLoading={isFaqLoading}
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

      <FaqFormModal
        open={faqModalOpen}
        onClose={handleCloseFaqModal}
        faq={selectedFaq}
        mode={faqModalMode}
        resetFilters={handleResetFilters}
      />

      <Dialog open={viewAnswerModalOpen} onOpenChange={setViewAnswerModalOpen}>
        <DialogContent className="sm:max-w-[670px] max-h-[60vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>FAQ Answer</DialogTitle>
          </DialogHeader>
          <div className="max-h-[60vh] overflow-y-auto rounded-lg bg-gray-50 p-4">
            <p className="text-sm whitespace-pre-line">{currentAnswer}</p>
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
        onConfirm={handleDeleteFaq}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setFaqToDelete(null);
        }}
        title="Delete FAQ"
        description={`Are you sure you want to delete the FAQ "${faqToDelete?.question}"?`}
        confirmText="Yes, Delete!"
        isLoading={deleteFaqMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default FaqList;
