'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  useDeleteNewsletter,
  useExportNewsletter,
  useGetNewsletters,
} from '@/data/newsletter-api';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Copy, Download, RotateCcw, Search, Trash, X } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';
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
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
import { usePermission } from '@/hooks/use-permission';

const NewsletterList = () => {

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canDelete = permissions.includes('delete-othermanagement-websitenewsletters');
  const canView = permissions.includes('view-othermanagement-websitenewsletters');

  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [newsletterToDelete, setNewsletterToDelete] = useState(null);

  const { data, isLoading } = useGetNewsletters({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
  });

  const deleteMutation = useDeleteNewsletter();

  const handleOpenDeleteConfirm = (newsletter) => {
    setNewsletterToDelete(newsletter);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteNewsletter = async () => {
    if (!newsletterToDelete) return;
    try {
      await deleteMutation.mutateAsync(newsletterToDelete._id);
      setDeleteConfirmOpen(false);
      setNewsletterToDelete(null);
    } catch (error) {
      console.error('Failed to delete newsletter:', error);
    }
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setPagination({ ...pagination, pageIndex: 0 });
  };
  const handleCopyAllEmails = async () => {
    const emails = data?.data?.map((item) => item.email) || [];

    if (emails.length === 0) {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>No emails to copy!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      return;
    }

    try {
      await navigator.clipboard.writeText(emails.join('\n'));

      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Copied {emails.length} emails!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    } catch (error) {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              Failed to copy emails please try again or copy manually
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    }
  };
  const exportMutation = useExportNewsletter();

  const handleExcelExport = async () => {
    try {
      const blob = await exportMutation.mutateAsync();

      // Create download link
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute(
        'download',
        `newsletters_${new Date().toISOString().slice(0, 10)}.xlsx`,
      );
      document.body.appendChild(link);
      link.click();

      // Clean up
      setTimeout(() => {
        window.URL.revokeObjectURL(url);
        link.parentNode.removeChild(link);
      }, 100);
    } catch (error) {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>Export failed: {error.message}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    }
  };

  const columns = useMemo(() => {
    const _canDelete = permissions.includes('delete-othermanagement-websitenewsletters');
    const _showActionsCol = _canDelete;

    const base = [
      {
        id: '_id',
        accessorKey: '_id',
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
        meta: { cellClassName: '', skeleton: <Skeleton className="h-4 w-full" /> },
      },
      {
        id: 'email',
        accessorKey: 'email',
        header: 'Email',
        size: 250,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono hover:text-primary-active">
            {row.original.email}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-30" />,
        },
      },
      {
        accessorKey: 'subscriptionStatus',
        header: 'Subscription Status',
        size: 150,
        cell: ({ row }) => {
          const status = row.original.subscriptionStatus;
          const isSubscribed = status === 'subscribed';

          return (
            <span
              className={`text-sm font-medium ${
                isSubscribed ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {isSubscribed ? 'Subscribed' : 'Unsubscribed'}
            </span>
          );
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-24" />,
        },
      },
    ];

    if (_showActionsCol) {
      base.push({
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex gap-1">
            {_canDelete && (
              <Button
                size="sm"
                variant="outline"
                onClick={() => handleOpenDeleteConfirm(row.original)}
                className="h-8 w-8 p-0"
                title="Delete Lead"
              >
                <Trash className="h-4 w-4" />
              </Button>
            )}
          </div>
        ),
      });
    }

    return base;
  }, [permissions, pagination.pageIndex, pagination.pageSize]);

  const table = useReactTable({
    data: data?.data || [],
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => row._id,
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualFiltering: true,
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
                placeholder="Search Emails..."
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isLoading}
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

            <Button
              variant="outline"
              size="sm"
              className="h-8 px-3"
              onClick={handleResetFilters}
              disabled={searchQuery === ''}
            >
              <RotateCcw className="h-4 w-4" />
            </Button>
            {canView && (
              <Button
                variant="outline"
                size="sm"
                // className="h-8 px-3"
                onClick={handleCopyAllEmails}
                disabled={!data?.data?.length}
              >
                <Copy className="h-4 w-4 mr-2" />
                Copy All
              </Button>
            )}
          </div>
        </CardHeading>
        {canView && (
          <Button
            variant="outline"
            size="sm"
            // className="h-8 px-3"
            onClick={handleExcelExport}
            disabled={!data?.data?.length || exportMutation.isPending}
          >
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        )}
      </CardHeader>
    );
  };

  return (
    <>
      <DataGrid
        table={table}
        recordCount={data?.pagination?.total || 0}
        isLoading={isLoading}
        tableLayout={{
          cellBorder: true,
        }}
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
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteNewsletter}
        onCancel={() => {
          setDeleteConfirmOpen(false);
          setNewsletterToDelete(null);
        }}
        title="Delete Newsletter Entry?"
        description={`Are you sure you want to delete "${newsletterToDelete?.email}"? `}
        confirmText="Yes, Delete!"
        isLoading={deleteMutation.isPending}
        canDelete={canDelete}
      />
    </>
  );
};

export default NewsletterList;
