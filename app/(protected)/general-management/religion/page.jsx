'use client';
import { useMemo, useState } from 'react';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Plus, Search, Trash, Pencil, X } from 'lucide-react';
import { toast } from 'sonner';

import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardFooter, CardHeader, CardHeading, CardTable, CardTitle } from '@/components/ui/card';
import { DataGrid } from '@/components/ui/data-grid';
import { DataGridPagination } from '@/components/ui/data-grid-pagination';
import { DataGridTable } from '@/components/ui/data-grid-table';
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
import { Container } from '@/components/common/container';

import ReligionFormModal from './components/religionformmodal'; // Import the single modal
import {
      Toolbar,
      ToolbarActions,
      ToolbarHeading,
      ToolbarTitle,
    } from '@/components/common/toolbar';
    import {
      Breadcrumb,
      BreadcrumbItem,
      BreadcrumbLink,
      BreadcrumbList,
      BreadcrumbPage,
      BreadcrumbSeparator,
    } from '@/components/ui/breadcrumb';
import { TOASTER_POSITION } from '@/config/settings.config';
// Dummy JSON for Religions
const RELIGIONS_DATA = [
  {
    id: 1,
    name: 'Hindu',
  },
  {
    id: 2,
    name: 'Muslim',
  },
  {
    id: 3,
    name: 'Christian',
  },
 {
    id: 4,
    name: 'Jain',
  },
];

const ReligionManagement = () => {
  const [religionEntries, setReligionEntries] = useState(RELIGIONS_DATA);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [rowSelection, setRowSelection] = useState({});
  const [religionSearchQuery, setReligionSearchQuery] = useState('');

  // State for the single Add/Edit Religion Modal
  const [isReligionFormModalOpen, setIsReligionFormModalOpen] = useState(false);
  const [selectedReligion, setSelectedReligion] = useState(null); // Null for Add, object for Edit
  const [isLoading, setIsLoading] = useState(false); // For modal submission state

  // State for Delete Confirmation Dialog
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [religionToDelete, setReligionToDelete] = useState(null);

  // Function to open the modal for adding a religion entry
  const handleAddReligionClick = () => {
    setSelectedReligion(null); // Important: Clear selectedReligion for "Add" mode
    setIsReligionFormModalOpen(true);
  };

  // Function to open the modal for editing a religion entry
  const handleEditReligionClick = (religion) => {
    setSelectedReligion(religion); // Set the religion entry to be edited
    setIsReligionFormModalOpen(true);
  };

  // Function to close the Add/Edit Religion Modal
  const handleCloseReligionFormModal = () => {
    setIsReligionFormModalOpen(false);
    setSelectedReligion(null); // Reset selected religion when modal closes
  };

  // --- CRUD Operations Handlers (Simulated API Calls) ---

  const handleSaveReligion = async (religionData) => {
    setIsLoading(true);
    console.log('Attempting to save religion:', religionData);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          if (religionData.id) {
            // This is an EDIT operation
            setReligionEntries((prevEntries) =>
              prevEntries.map((entry) =>
                entry.id === religionData.id ? { ...entry, name: religionData.name } : entry
              )
            );
            toast.custom(
              (t) => (
                <Alert variant="mono" icon="success" close={false} className="w-80">
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Religion updated successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION }
            );
            console.log('Religion updated:', religionData);
          } else {
            // This is an ADD operation
            const newId = Math.max(...religionEntries.map((e) => e.id)) + 1;
            const newEntry = { id: newId, name: religionData.name };
            setReligionEntries((prevEntries) => [...prevEntries, newEntry]);
            toast.custom(
              (t) => (
                <Alert variant="mono" icon="success" close={false} className="w-80">
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Religion added successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION }
            );
            console.log('Religion added:', newEntry);
          }
          handleCloseReligionFormModal(); // Close modal on success
          resolve();
        } catch (error) {
          console.error('Failed to save religion:', error);
          toast.custom(
            (t) => (
              <Alert variant="mono" icon="error" close={false} className="w-80">
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Failed to save religion</AlertTitle>
              </Alert>
            ),
            { position: TOASTER_POSITION }
          );
          reject(error);
        } finally {
          setIsLoading(false);
        }
      }, 1000); // Simulate network delay
    });
  };

  const handleDeleteReligion = (religionId) => {
    setReligionEntries((prevEntries) => prevEntries.filter((entry) => entry.id !== religionId));
    toast.custom(
      (t) => (
        <Alert variant="mono" icon="success" close={false} className="w-80">
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>Religion deleted successfully</AlertTitle>
        </Alert>
      ),
      {
        position: TOASTER_POSITION,
      }
    );
  };

  // --- Filtering Logic ---
  const filteredReligionData = useMemo(() => {
    let filtered = religionEntries;

    if (religionSearchQuery) {
      const searchLower = religionSearchQuery.toLowerCase();
      filtered = filtered.filter((item) => item.name.toLowerCase().includes(searchLower));
    }

    return filtered;
  }, [religionSearchQuery, religionEntries]);

  // --- Table Columns Definition ---
  const columns = useMemo(
    () => [
      {
        header: '#',
        size: 25,
        cell: ({ row, table }) => {
          const index = table.getSortedRowModel().rows.indexOf(row);
          return (
            <span className="text-sm font-medium text-mono">
              {index + 1 + pagination.pageIndex * pagination.pageSize}
            </span>
          );
        },
      },
      {
        id: 'name',
        accessorKey: 'name',
        accessorFn: (row) => row.name,
        header: 'Religion Name',
        size: 250,
        cell: ({ row }) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {row.original.name}
          </span>
        ),
        meta: {
          cellClassName: '',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 50,
        cell: ({ row }) => (
          <>
            <Button size="sm" className="mx-2 my-0" variant="outline" onClick={() => handleEditReligionClick(row.original)}>
              <Pencil />
            </Button>
            <Button
              className="mx-2 my-0"
              size="sm"
              variant="outline"
              onClick={() => {
                setReligionToDelete(row.original);
                setDeleteConfirmOpen(true);
              }}
            >
              <Trash />
            </Button>
          </>
        ),
        meta: {
          headerClassName: '',
        },
      },
    ],
    [pagination] // Re-render columns if pagination changes to update row numbers
  );

  const table = useReactTable({
    data: filteredReligionData,
    columns,
    pageCount: Math.ceil((filteredReligionData?.length || 0) / pagination.pageSize),
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      rowSelection,
      globalFilter: religionSearchQuery,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
     
     <Container className='pb-3'>
            <Toolbar>
              <ToolbarHeading>
                <ToolbarTitle>Religions Management</ToolbarTitle>
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Religions </BreadcrumbPage>
                    </BreadcrumbItem>
                  </BreadcrumbList>
                </Breadcrumb>
              </ToolbarHeading>
              <ToolbarActions></ToolbarActions>
            </Toolbar>
          </Container>
      <Container>
        <DataGrid
          table={table}
          recordCount={filteredReligionData?.length || 0}
          tableLayout={{
            cellBorder: true,
          }}
        >
          <Card>
            <CardHeader>
              <CardHeading>
                <div className="flex items-center gap-2.5">
                  <div className="relative">
                    <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
                    <Input
                      placeholder="Search religions..."
                      value={religionSearchQuery}
                      onChange={(e) => setReligionSearchQuery(e.target.value)}
                      className="ps-9 w-40"
                    />
                    {religionSearchQuery.length > 0 && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => setReligionSearchQuery('')}
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeading>
              <Button variant="primary" onClick={handleAddReligionClick}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Religion
              </Button>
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

      {/* Single Religion Add/Edit Modal */}
      <ReligionFormModal
        isOpen={isReligionFormModalOpen}
        onClose={handleCloseReligionFormModal}
        onSubmit={handleSaveReligion} // This handles both add and edit logic
        initialData={selectedReligion} // Pass null for add, object for edit
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="md:max-w-[375px]">
          <DialogHeader>
            <DialogTitle>Delete Religion Entry</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">Are you sure you want to delete this religion entry? This action cannot be undone.</p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                if (religionToDelete) {
                  handleDeleteReligion(religionToDelete.id);
                  setDeleteConfirmOpen(false);
                  setReligionToDelete(null);
                }
              }}
            >
              Yes, Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default ReligionManagement;