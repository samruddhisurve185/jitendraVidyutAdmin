'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { useDeleteStation, useGetStations, useUploadStationExcel } from '@/data/station-api';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import {
  Download,
  Eye,
  Filter,
  Pencil,
  Plus,
  RotateCcw,
  Search,
  Trash,
  X,
} from 'lucide-react';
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
import StationFormModal from './stationformmodal';
import ExcelImportModal from '@/components/uploads/ExcelImportModal';

const StationList = () => {
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: 10 });
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearchQuery, setDebouncedSearchQuery] = useState('');
  const [selectedStatuses, setSelectedStatuses] = useState([]);
  const [formModalOpen, setFormModalOpen] = useState(false);
  const [excelModalOpen, setExcelModalOpen] = useState(false);
  const [formModalMode, setFormModalMode] = useState('add');
  const [selectedStation, setSelectedStation] = useState(null);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [stationToDelete, setStationToDelete] = useState(null);
  const searchInputRef = useRef(null);
  const searchDebounceTimeout = useRef(null);

  // Debounce search query updates
  useEffect(() => {
    if (searchDebounceTimeout.current) {
      clearTimeout(searchDebounceTimeout.current);
    }

    searchDebounceTimeout.current = setTimeout(() => {
      setDebouncedSearchQuery(searchQuery);
      setPagination(prev => ({ ...prev, pageIndex: 0 }));
    }, 500);

    return () => {
      if (searchDebounceTimeout.current) {
        clearTimeout(searchDebounceTimeout.current);
      }
    };
  }, [searchQuery]);

  const { data, isLoading } = useGetStations({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery: debouncedSearchQuery,
    statusFilters: selectedStatuses,
  });

  const deleteMutation = useDeleteStation();

  const handleOpenAddModal = () => {
    setSelectedStation(null);
    setFormModalMode('add');
    setFormModalOpen(true);
  };

  const handleOpenExcelModal = () => {
    setExcelModalOpen(true);
  }

  const handleCloseExcelModal = () => {
    setExcelModalOpen(false);
  };

  const handleOpenEditModal = (station) => {
    setSelectedStation(station);
    setFormModalMode('edit');
    setFormModalOpen(true);
  };

  const handleCloseModal = () => {
    setFormModalOpen(false);
    setSelectedStation(null);
  };

  const handleDeleteStation = async () => {
    if (!stationToDelete) return;
    await deleteMutation.mutateAsync(stationToDelete._id);
    setDeleteConfirmOpen(false);
  };

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    );
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setDebouncedSearchQuery('');
    setSelectedStatuses([]);
    setPagination((prev) => ({ ...prev, pageIndex: 0 }));
  };

  const columns = useMemo(
    () => [
      {
        header: '#',
        size: 40,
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
        accessorKey: 'name',
        header: 'Station Name',
        size: 200,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono line-clamp-2">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
          cellClassName: 'border-r',
        },
      },
      {
        accessorKey: 'status',
        header: 'Status',
        size: 80,
        cell: ({ row }) => (
          <span
            className={`text-sm font-medium ${row.original.status ? 'text-green-500' : 'text-red-500'
              }`}
          >
            {row.original.status ? 'Active' : 'Inactive'}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
          cellClassName: 'border-r',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex space-x-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => handleOpenEditModal(row.original)}
              className="h-8 w-8 p-0"
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setStationToDelete(row.original);
                setDeleteConfirmOpen(true);
              }}
              className="h-8 w-8 p-0"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        ),
        meta: { skeleton: <Skeleton className="h-8 w-20" /> },
      },
    ],
    [pagination.pageIndex, pagination.pageSize],
  );

  const table = useReactTable({
    data: data?.data || [],
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    state: { pagination },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
  });

  return (
    <>
      <DataGrid
        table={table}
        recordCount={data?.pagination?.total || 0}
        isLoading={isLoading}
        tableLayout={{ cellBorder: true }}
      >
        <Card>
          <CardHeader>
            <CardHeading>
              <div className="flex items-center gap-2.5">
                <div className="relative">
                  <Search className="size-4 absolute start-3 top-1/2 -translate-y-1/2" />
                  <Input
                    ref={searchInputRef}
                    placeholder="Search stations..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="ps-9 w-64"
                  />
                  {searchQuery && (
                    <Button
                      variant="ghost"
                      className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                      onClick={() => setSearchQuery('')}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline">
                      <Filter className="mr-2 h-4 w-4" />
                      Status
                      {selectedStatuses.length > 0 && (
                        <Badge className="ml-2" variant="secondary">
                          {selectedStatuses.length}
                        </Badge>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-40 p-3" align="start">
                    <div className="space-y-3">
                      <div className="text-xs font-medium">Status Filter</div>
                      {['active', 'inactive'].map((status) => (
                        <div key={status} className="flex items-center gap-2">
                          <Checkbox
                            id={`status-${status}`}
                            checked={selectedStatuses.includes(status)}
                            onCheckedChange={(checked) =>
                              handleStatusChange(checked, status)
                            }
                          />
                          <Label
                            htmlFor={`status-${status}`}
                            className="capitalize"
                          >
                            {status}
                          </Label>
                        </div>
                      ))}
                    </div>
                  </PopoverContent>
                </Popover>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleResetFilters}
                  disabled={!searchQuery && selectedStatuses.length === 0}
                  className="h-8 px-3"
                >
                  <RotateCcw className="h-4 w-4" />
                </Button>
              </div>
            </CardHeading>
            <div className='flex items-center gap-2.5'>
              <Button
                variant="outline"
                onClick={handleOpenExcelModal}
                disabled={isLoading}
              >
                <Download className="mr-2 h-4 w-4" />
                Excel
              </Button>
              <Button
                variant="primary"
                onClick={handleOpenAddModal}
                disabled={isLoading}
              >
                <Plus className="mr-2 h-4 w-4" />
                Add New Station
              </Button>
            </div>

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

      <StationFormModal
        open={formModalOpen}
        onClose={handleCloseModal}
        station={selectedStation}
        mode={formModalMode}
        resetFilters={handleResetFilters}
      />

      <ExcelImportModal
        open={excelModalOpen}
        onClose={handleCloseExcelModal}
        uploadMutation={useUploadStationExcel}
        queryKey={["stations"]}
        templatePath={"/excel-formats/stationExportExcelFormat.xlsx"}
        templateFileName={"stationExportExcelFormat.xlsx"}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteStation}
        title="Delete Station?"
        description={`Are you sure you want to delete "${stationToDelete?.name}"? `}
        confirmText="Yes Delete!"
        isLoading={deleteMutation.isPending}
      />
    </>
  );
};

export default StationList;
