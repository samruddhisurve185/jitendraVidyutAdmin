'use client';

import { useMemo, useState } from 'react';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Pencil, Plus, Search, Trash, X } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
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
  CardContent,
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
  CardTitle,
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
import { Container } from '@/components/common/container';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';
import NannyServiceableAgeFormModal from './components/nannyageformmodal'; // Import the single modal
import { TOASTER_POSITION } from '@/config/settings.config';

// Dummy JSON for Nanny Serviceable Ages
const NANNY_AGES_DATA = [
 
  { id: 1, range: "<1 month" },
  { id: 2, range: "1 month to 3 months" },
  { id: 3, range: "4 months to 1 year" },
  { id: 4, range: "1 to 3 years" },
  { id: 5, range: "3 to 10 years" },
  { id: 6, range: "10+ years" }

];

const NannyServiceableAgeManagement = () => {
  const [ageEntries, setAgeEntries] = useState(NANNY_AGES_DATA);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [rowSelection, setRowSelection] = useState({});
  const [ageSearchQuery, setAgeSearchQuery] = useState('');

  // State for the single Add/Edit Nanny Serviceable Age Modal
  const [isAgeFormModalOpen, setIsAgeFormModalOpen] = useState(false);
  const [selectedAge, setSelectedAge] = useState(null); // Null for Add, object for Edit
  const [isLoading, setIsLoading] = useState(false); // For modal submission state

  // State for Delete Confirmation Dialog
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [ageToDelete, setAgeToDelete] = useState(null);

  // Function to open the modal for adding an age entry
  const handleAddAgeClick = () => {
    setSelectedAge(null); // Important: Clear selectedAge for "Add" mode
    setIsAgeFormModalOpen(true);
  };

  // Function to open the modal for editing an age entry
  const handleEditAgeClick = (age) => {
    setSelectedAge(age); // Set the age entry to be edited
    setIsAgeFormModalOpen(true);
  };

  // Function to close the Add/Edit Nanny Serviceable Age Modal
  const handleCloseAgeFormModal = () => {
    setIsAgeFormModalOpen(false);
    setSelectedAge(null); // Reset selected age when modal closes
  };

  // --- CRUD Operations Handlers (Simulated API Calls) ---

  const handleSaveAge = async (ageData) => {
    setIsLoading(true);
    console.log('Attempting to save age range:', ageData);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          if (ageData.id) {
            // This is an EDIT operation
            setAgeEntries((prevEntries) =>
              prevEntries.map((entry) =>
                entry.id === ageData.id
                  ? { ...entry, range: ageData.range }
                  : entry,
              ),
            );
            toast.custom(
              (t) => (
                <Alert
                  variant="mono"
                  icon="success"
                  close={false}
                  className="w-80"
                >
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Age range updated successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION },
            );
            console.log('Age range updated:', ageData);
          } else {
            // This is an ADD operation
            const newId = Math.max(...ageEntries.map((e) => e.id)) + 1;
            const newEntry = { id: newId, range: ageData.range };
            setAgeEntries((prevEntries) => [...prevEntries, newEntry]);
            toast.custom(
              (t) => (
                <Alert
                  variant="mono"
                  icon="success"
                  close={false}
                  className="w-80"
                >
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Age range added successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION },
            );
            console.log('Age range added:', newEntry);
          }
          handleCloseAgeFormModal(); // Close modal on success
          resolve();
        } catch (error) {
          console.error('Failed to save age range:', error);
          toast.custom(
            (t) => (
              <Alert variant="mono" icon="error" close={false} className="w-80">
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Failed to save age range</AlertTitle>
              </Alert>
            ),
            { position: TOASTER_POSITION },
          );
          reject(error);
        } finally {
          setIsLoading(false);
        }
      }, 1000); // Simulate network delay
    });
  };

  const handleDeleteAge = (ageId) => {
    setAgeEntries((prevEntries) =>
      prevEntries.filter((entry) => entry.id !== ageId),
    );
    toast.custom(
      (t) => (
        <Alert variant="mono" icon="success" close={false} className="w-80">
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>Age range deleted successfully</AlertTitle>
        </Alert>
      ),
      {
        position: TOASTER_POSITION,
      },
    );
  };

  // --- Filtering Logic ---
  const filteredAgeData = useMemo(() => {
    let filtered = ageEntries;

    if (ageSearchQuery) {
      const searchLower = ageSearchQuery.toLowerCase();
      filtered = filtered.filter((item) =>
        item.range.toLowerCase().includes(searchLower),
      );
    }

    return filtered;
  }, [ageSearchQuery, ageEntries]);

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
        id: 'range',
        accessorKey: 'range',
        accessorFn: (row) => row.range,
        header: 'Nanny Serviceable Ages',
        size: 250,
        cell: ({ row }) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {row.original.range}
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
            <Button
              size="sm"
              className="mx-2 my-0"
              variant="outline"
              onClick={() => handleEditAgeClick(row.original)}
            >
              <Pencil />
            </Button>
            <Button
              className="mx-2 my-0"
              size="sm"
              variant="outline"
              onClick={() => {
                setAgeToDelete(row.original);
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
    [pagination], // Re-render columns if pagination changes to update row numbers
  );

  const table = useReactTable({
    data: filteredAgeData,
    columns,
    pageCount: Math.ceil((filteredAgeData?.length || 0) / pagination.pageSize),
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      rowSelection,
      globalFilter: ageSearchQuery,
    },
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
    getCoreRowModel: getCoreRowModel(),
  });

  return (
    <>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Nanny Serviceble Ages Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Nanny Ages </BreadcrumbPage>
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
          recordCount={filteredAgeData?.length || 0}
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
                      placeholder="Search age ranges..."
                      value={ageSearchQuery}
                      onChange={(e) => setAgeSearchQuery(e.target.value)}
                      className="ps-9 w-45"
                    />
                    {ageSearchQuery.length > 0 && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => setAgeSearchQuery('')}
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeading>
              <Button variant="primary" onClick={handleAddAgeClick}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Age Range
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

      {/* Single Nanny Serviceable Age Add/Edit Modal */}
      <NannyServiceableAgeFormModal
        isOpen={isAgeFormModalOpen}
        onClose={handleCloseAgeFormModal}
        onSubmit={handleSaveAge} // This handles both add and edit logic
        initialData={selectedAge} // Pass null for add, object for edit
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="md:max-w-[375px]">
          <DialogHeader>
            <DialogTitle>Delete Age Range Entry</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Are you sure you want to delete this age range entry? This action
            cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                if (ageToDelete) {
                  handleDeleteAge(ageToDelete.id);
                  setDeleteConfirmOpen(false);
                  setAgeToDelete(null);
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

export default NannyServiceableAgeManagement;
