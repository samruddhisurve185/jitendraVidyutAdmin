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

import LanguageFormModal from './components/languageformmodal.jsx'; // Import the single modal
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
import { TOASTER_POSITION } from '@/config/settings.config.js';
// Dummy JSON for Languages
const LANGUAGES_DATA = [
  {
    id: 1,
    name: 'Marathi',
  },
  {
    id: 2,
    name: 'Hindi',
  },
  {
    id: 3,
    name: 'French',
  },
  {
    id: 4,
    name: 'English',
  },
  {
    id: 5,
    name: 'Tamil',
  },
 
];

const LanguageManagement = () => {
  const [languageEntries, setLanguageEntries] = useState(LANGUAGES_DATA);
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  });
  const [rowSelection, setRowSelection] = useState({});
  const [languageSearchQuery, setLanguageSearchQuery] = useState('');

  // State for the single Add/Edit Language Modal
  const [isLanguageFormModalOpen, setIsLanguageFormModalOpen] = useState(false);
  const [selectedLanguage, setSelectedLanguage] = useState(null); // Null for Add, object for Edit
  const [isLoading, setIsLoading] = useState(false); // For modal submission state

  // State for Delete Confirmation Dialog
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [languageToDelete, setLanguageToDelete] = useState(null);

  // Function to open the modal for adding a language entry
  const handleAddLanguageClick = () => {
    setSelectedLanguage(null); // Important: Clear selectedLanguage for "Add" mode
    setIsLanguageFormModalOpen(true);
  };

  // Function to open the modal for editing a language entry
  const handleEditLanguageClick = (language) => {
    setSelectedLanguage(language); // Set the language entry to be edited
    setIsLanguageFormModalOpen(true);
  };

  // Function to close the Add/Edit Language Modal
  const handleCloseLanguageFormModal = () => {
    setIsLanguageFormModalOpen(false);
    setSelectedLanguage(null); // Reset selected language when modal closes
  };

  // --- CRUD Operations Handlers (Simulated API Calls) ---

  const handleSaveLanguage = async (languageData) => {
    setIsLoading(true);
    console.log('Attempting to save language:', languageData);

    return new Promise((resolve, reject) => {
      setTimeout(() => {
        try {
          if (languageData.id) {
            // This is an EDIT operation
            setLanguageEntries((prevEntries) =>
              prevEntries.map((entry) =>
                entry.id === languageData.id ? { ...entry, name: languageData.name } : entry
              )
            );
            toast.custom(
              (t) => (
                <Alert variant="mono" icon="success" close={false} className="w-80">
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Language updated successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION }
            );
            console.log('Language updated:', languageData);
          } else {
            // This is an ADD operation
            const newId = Math.max(...languageEntries.map((e) => e.id)) + 1;
            const newEntry = { id: newId, name: languageData.name };
            setLanguageEntries((prevEntries) => [...prevEntries, newEntry]);
            toast.custom(
              (t) => (
                <Alert variant="mono" icon="success" close={false} className="w-80">
                  <AlertIcon>
                    <RiCheckboxCircleFill />
                  </AlertIcon>
                  <AlertTitle>Language added successfully</AlertTitle>
                </Alert>
              ),
              { position: TOASTER_POSITION }
            );
            console.log('Language added:', newEntry);
          }
          handleCloseLanguageFormModal(); // Close modal on success
          resolve();
        } catch (error) {
          console.error('Failed to save language:', error);
          toast.custom(
            (t) => (
              <Alert variant="mono" icon="error" close={false} className="w-80">
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Failed to save language</AlertTitle>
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

  const handleDeleteLanguage = (languageId) => {
    setLanguageEntries((prevEntries) => prevEntries.filter((entry) => entry.id !== languageId));
    toast.custom(
      (t) => (
        <Alert variant="mono" icon="success" close={false} className="w-80">
          <AlertIcon>
            <RiCheckboxCircleFill />
          </AlertIcon>
          <AlertTitle>Language deleted successfully</AlertTitle>
        </Alert>
      ),
      {
        position: TOASTER_POSITION,
      }
    );
  };

  // --- Filtering Logic ---
  const filteredLanguageData = useMemo(() => {
    let filtered = languageEntries;

    if (languageSearchQuery) {
      const searchLower = languageSearchQuery.toLowerCase();
      filtered = filtered.filter((item) => item.name.toLowerCase().includes(searchLower));
    }

    return filtered;
  }, [languageSearchQuery, languageEntries]);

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
        header: 'Language',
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
            <Button size="sm" className="mx-2 my-0" variant="outline" onClick={() => handleEditLanguageClick(row.original)}>
              <Pencil />
            </Button>
            <Button
              className="mx-2 my-0"
              size="sm"
              variant="outline"
              onClick={() => {
                setLanguageToDelete(row.original);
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
    data: filteredLanguageData,
    columns,
    pageCount: Math.ceil((filteredLanguageData?.length || 0) / pagination.pageSize),
    getRowId: (row) => String(row.id),
    state: {
      pagination,
      rowSelection,
      globalFilter: languageSearchQuery,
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
                <ToolbarTitle>Languages Management</ToolbarTitle>
                <Breadcrumb>
                  <BreadcrumbList>
                    <BreadcrumbItem>
                      <BreadcrumbLink href="/">Home</BreadcrumbLink>
                    </BreadcrumbItem>
                    <BreadcrumbSeparator />
                    <BreadcrumbItem>
                      <BreadcrumbPage>Languages</BreadcrumbPage>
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
          recordCount={filteredLanguageData?.length || 0}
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
                      placeholder="Search languages..."
                      value={languageSearchQuery}
                      onChange={(e) => setLanguageSearchQuery(e.target.value)}
                      className="ps-9 w-40"
                    />
                    {languageSearchQuery.length > 0 && (
                      <Button
                        mode="icon"
                        variant="ghost"
                        className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                        onClick={() => setLanguageSearchQuery('')}
                      >
                        <X />
                      </Button>
                    )}
                  </div>
                </div>
              </CardHeading>
              <Button variant="primary" onClick={handleAddLanguageClick}>
                <Plus className="mr-2 h-4 w-4" />
                Add New Language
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

      {/* Single Language Add/Edit Modal */}
      <LanguageFormModal
        isOpen={isLanguageFormModalOpen}
        onClose={handleCloseLanguageFormModal}
        onSubmit={handleSaveLanguage} // This handles both add and edit logic
        initialData={selectedLanguage} // Pass null for add, object for edit
        isLoading={isLoading}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <DialogContent className="md:max-w-[375px]">
          <DialogHeader>
            <DialogTitle>Delete Language Entry</DialogTitle>
          </DialogHeader>
          <p className="text-sm text-black/60">Are you sure you want to delete this language entry? This action cannot be undone.</p>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Cancel</Button>
            </DialogClose>
            <Button
              variant="primary"
              onClick={() => {
                if (languageToDelete) {
                  handleDeleteLanguage(languageToDelete.id);
                  setDeleteConfirmOpen(false);
                  setLanguageToDelete(null);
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

export default LanguageManagement;