'use client';

import { useMemo, useState } from 'react';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
import { Pencil, Plus, Search, Trash, X } from 'lucide-react';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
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
import EducationFormModal from './components/educationformmodal';

// Dummy JSON for Education Details
const EDUCATION_DATA = [
  {
    id: 1,
    details: 'Uneducated',
  },
  {
    id: 2,
    details: 'Below 10th',
  },
  {
    id: 3,
    details: '10th',
  },
  {
    id: 4,
    details: '12th',
  },
];

const EducationManagement = () => {
  const [educationEntries, setEducationEntries] = useState(EDUCATION_DATA);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [rowSelection, setRowSelection] = useState({});
  const [educationSearchQuery, setEducationSearchQuery] = useState('');

  // State for the single Add/Edit Education Modal
  const [isEducationFormModalOpen, setIsEducationFormModalOpen] =
    useState(false);
  const [selectedEducation, setSelectedEducation] = useState(null); // Null for Add, object for Edit
  const [isLoading, setIsLoading] = useState(false); // For modal submission state

  // State for Delete Confirmation Dialog
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [educationToDelete, setEducationToDelete] = useState(null);

  // Function to open the modal for adding an education entry
  const handleAddEducationClick = () => {
    setSelectedEducation(null); // Important: Clear selectedEducation for "Add" mode
    setIsEducationFormModalOpen(true);
  };

  // Function to open the modal for editing an education entry
  const handleEditEducationClick = (education) => {
    setSelectedEducation(education); // Set the education entry to be edited
    setIsEducationFormModalOpen(true);
  };

  // Function to close the Add/Edit Education Modal
  const handleCloseEducationFormModal = () => {
    setIsEducationFormModalOpen(false);
    setSelectedEducation(null); // Reset selected education when modal closes
  };

  // --- CRUD Operations Handlers (Simulated API Calls) ---

  const handleSaveEducation = async (educationData) => {
    setIsLoading(true);
    console.log('Attempting to save education:', educationData);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          if (educationData.id) {
            // This is an EDIT operation
            setEducationEntries((prevEntries) =>
              prevEntries.map((entry) =>
                entry.id === educationData.id
                  ? { ...entry, details: educationData.details }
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
                  <AlertTitle>Education updated successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION },
            );
            console.log('Education updated:', educationData);
          } else {
            // This is an ADD operation
            const newId = Math.max(...educationEntries.map((e) => e.id)) + 1;
            const newEntry = { id: newId, details: educationData.details };
            setEducationEntries((prevEntries) => [...prevEntries, newEntry]);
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
                  <AlertTitle>Education added successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION },
            );
            console.log('Education added:', newEntry);
          }
          handleCloseEducationFormModal(); // Close modal on success
          resolve();
        } catch (error) {
          console.error('Failed to save education:', error);
          toast.custom(
            (t) => (
              <Alert variant="mono" icon="error" close={false} className="w-80">
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Failed to save education</AlertTitle>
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

  const handleDeleteEducation = (educationId) => {
    setEducationEntries((prevEntries) =>
      prevEntries.filter((entry) => entry.id !== educationId),
    );
    toast.custom(
      (t) => (
        <Alert variant="mono" icon="success" close={false} className="w-80">
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>Education deleted successfully</AlertTitle>
        </Alert>
      ),
      {
        position: TOASTER_POSITION,
      },
    );
  };

  // --- Filtering Logic ---
  const filteredEducationData = useMemo(() => {
    let filtered = educationEntries;

    if (educationSearchQuery) {
      const searchLower = educationSearchQuery.toLowerCase();
      filtered = filtered.filter((item) =>
        item.details.toLowerCase().includes(searchLower),
      );
    }

    return filtered;
  }, [educationSearchQuery, educationEntries]);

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
        id: 'details',
        accessorKey: 'details',
        accessorFn: (row) => row.details,
        header: 'Education Details',
        size: 250,
        cell: ({ row }) => (
          <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
            {row.original.details}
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
              onClick={() => handleEditEducationClick(row.original)}
            >
              <Pencil />
            </Button>
            <Button
              className="mx-2 my-0"
              size="sm"
              variant="outline"
              onClick={() => {
                setEducationToDelete(row.original);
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
    data: filteredEducationData,
    columns,
    pageCount: Math.ceil(
      (filteredEducationData?.length || 0) / pagination.pageSize,
    ),
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      rowSelection,
      globalFilter: educationSearchQuery,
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
            <ToolbarTitle>Education Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Education</BreadcrumbPage>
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
          recordCount={filteredEducationData?.length || 0}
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
                      placeholder="Search education..."
                      value={educationSearchQuery}
                      onChange={(e) => setEducationSearchQuery(e.target.value)}
                      className="ps-9 w-40"
                    />
                    {educationSearchQuery.length > 0 && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => setEducationSearchQuery('')}
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeading>
              <Button variant="primary" onClick={handleAddEducationClick}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Education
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

      {/* Single Education Add/Edit Modal */}
      <EducationFormModal
        isOpen={isEducationFormModalOpen}
        onClose={handleCloseEducationFormModal}
        onSubmit={handleSaveEducation} // This handles both add and edit logic
        initialData={selectedEducation} // Pass null for add, object for edit
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="md:max-w-[375px]">
          <DialogHeader>
            <DialogTitle>Delete Education Entry</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">
            Are you sure you want to delete this education entry? This action
            cannot be undone.
          </p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                if (educationToDelete) {
                  handleDeleteEducation(educationToDelete.id);
                  setDeleteConfirmOpen(false);
                  setEducationToDelete(null);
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

export default EducationManagement;
