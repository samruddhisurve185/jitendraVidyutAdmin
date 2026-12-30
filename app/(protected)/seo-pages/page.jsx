// 'use client';

// import { useMemo, useState } from 'react';
// import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
// import { getCoreRowModel, useReactTable } from '@tanstack/react-table';
// import {
//   Filter,
//   Pencil,
//   Plus,
//   RotateCcw,
//   Search,
//   Trash,
//   X,
// } from 'lucide-react';
// import { toast } from 'sonner';
// import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
// import { Badge } from '@/components/ui/badge';
// import {
//   Breadcrumb,
//   BreadcrumbItem,
//   BreadcrumbLink,
//   BreadcrumbList,
//   BreadcrumbPage,
//   BreadcrumbSeparator,
// } from '@/components/ui/breadcrumb';
// import { Button } from '@/components/ui/button';
// import {
//   Card,
//   CardContent,
//   CardFooter,
//   CardHeader,
//   CardHeading,
//   CardTable,
//   CardTitle,
// } from '@/components/ui/card';
// import { Checkbox } from '@/components/ui/checkbox';
// import { DataGrid } from '@/components/ui/data-grid';
// import { DataGridPagination } from '@/components/ui/data-grid-pagination';
// import { DataGridTable } from '@/components/ui/data-grid-table';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import {
//   Popover,
//   PopoverContent,
//   PopoverTrigger,
// } from '@/components/ui/popover';
// import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area';
// import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog';
// import { Container } from '@/components/common/container';
// import {
//   Toolbar,
//   ToolbarActions,
//   ToolbarHeading,
//   ToolbarTitle,
// } from '@/components/common/toolbar';
// import SeoPageFormModal from './components/seopageformmodal';
// import { TOASTER_POSITION } from '@/config/settings.config';

// // Dummy JSON for SEO Pages
// const SEO_PAGES_DATA = [
//   {
//     id: 1,
//     name: 'Home',
//     status: 'active',
//   },
//   {
//     id: 2,
//     name: 'Contact',
//     status: 'inactive',
//   },
//   {
//     id: 3,
//     name: 'Cook',
//     status: 'active',
//   },
//   {
//     id: 4,
//     name: "FAQ's",
//     status: 'active',
//   },
// ];

// const SeoPageManagement = () => {
//   const [seoPageEntries, setSeoPageEntries] = useState(SEO_PAGES_DATA);
//   const [pagination, setPagination] = useState({
//     pageIndex: 0,
//     pageSize: 10,
//   });
//   const [rowSelection, setRowSelection] = useState({});
//   const [seoPageSearchQuery, setSeoPageSearchQuery] = useState('');
//   const [selectedSeoPageStatuses, setSelectedSeoPageStatuses] = useState([]);

//   // State for the single Add/Edit SEO Page Modal
//   const [isSeoPageFormModalOpen, setIsSeoPageFormModalOpen] = useState(false);
//   const [selectedSeoPage, setSelectedSeoPage] = useState(null);
//   const [isSavingSeoPage, setIsSavingSeoPage] = useState(false);

//   // State for Delete Confirmation Dialog
//   const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
//   const [seoPageToDelete, setSeoPageToDelete] = useState(null);
//   const [isDeletingSeoPage, setIsDeletingSeoPage] = useState(false);

//   // Function to open the modal for adding a seo page entry
//   const handleAddSeoPageClick = () => {
//     setSelectedSeoPage(null);
//     setIsSeoPageFormModalOpen(true);
//   };

//   // Function to open the modal for editing a seo page entry
//   const handleEditSeoPageClick = (seoPage) => {
//     setSelectedSeoPage(seoPage);
//     setIsSeoPageFormModalOpen(true);
//   };

//   // Function to close the Add/Edit SEO Page Modal
//   const handleCloseSeoPageFormModal = () => {
//     setIsSeoPageFormModalOpen(false);
//     setSelectedSeoPage(null);
//   };

//   // --- CRUD Operations Handlers (Simulated API Calls) ---

//   const handleSaveSeoPage = async (seoPageData) => {
//     setIsSavingSeoPage(true);
//     console.log('Attempting to save seo page:', seoPageData);

//     return new Promise((resolve, reject) => {
//       setTimeout(() => {
//         try {
//           if (seoPageData.id) {
//             // This is an EDIT operation
//             setSeoPageEntries((prevEntries) =>
//               prevEntries.map((entry) =>
//                 entry.id === seoPageData.id
//                   ? {
//                       ...entry,
//                       name: seoPageData.name,
//                       status: seoPageData.status,
//                     }
//                   : entry,
//               ),
//             );
//             toast.custom(
//               (t) => (
//                 <Alert
//                   variant="mono"
//                   icon="success"
//                   close={false}
//                   className="w-80"
//                 >
//                   <AlertIcon>
//                     <RiCheckboxCircleFill />
//                   </AlertIcon>
//                   <AlertTitle>SEO Page updated successfully</AlertTitle>
//                 </Alert>
//               ),
//               { position: TOASTER_POSITION },
//             );
//             console.log('SEO Page updated:', seoPageData);
//           } else {
//             // This is an ADD operation
//             const newId = Math.max(...seoPageEntries.map((e) => e.id)) + 1;
//             const newEntry = {
//               id: newId,
//               name: seoPageData.name,
//               status: seoPageData.status,
//             };
//             setSeoPageEntries((prevEntries) => [...prevEntries, newEntry]);
//             toast.custom(
//               (t) => (
//                 <Alert
//                   variant="mono"
//                   icon="success"
//                   close={false}
//                   className="w-80"
//                 >
//                   <AlertIcon>
//                     <RiCheckboxCircleFill />
//                   </AlertIcon>
//                   <AlertTitle>SEO Page added successfully</AlertTitle>
//                 </Alert>
//               ),
//               { position: TOASTER_POSITION },
//             );
//             console.log('SEO Page added:', newEntry);
//           }
//           handleCloseSeoPageFormModal(); // Close modal on success
//           resolve();
//         } catch (error) {
//           console.error('Failed to save seo page:', error);
//           toast.custom(
//             (t) => (
//               <Alert variant="mono" icon="error" close={false} className="w-80">
//                 <AlertIcon>
//                   <RiErrorWarningFill />
//                 </AlertIcon>
//                 <AlertTitle>Failed to save SEO Page</AlertTitle>
//               </Alert>
//             ),
//             { position: TOASTER_POSITION },
//           );
//           reject(error);
//         } finally {
//           setIsSavingSeoPage(false);
//         }
//       }, 1000); // Simulate network delay
//     });
//   };

//   // Function to trigger the delete confirmation dialog
//   const triggerDeleteSeoPage = (seoPage) => {
//     setConfirmDeleteOpen(true);
//     setSeoPageToDelete(seoPage);
//   };

//   // Function to handle the actual deletion after confirmation
//   const handleConfirmDeleteSeoPage = async () => {
//     if (!seoPageToDelete) return;

//     setIsDeletingSeoPage(true);
//     console.log('Attempting to delete seo page:', seoPageToDelete.id);

//     try {
//       await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate API call delay

//       setSeoPageEntries((prevEntries) =>
//         prevEntries.filter((entry) => entry.id !== seoPageToDelete.id),
//       );
//       toast.custom(
//         (t) => (
//           <Alert variant="mono" icon="success" close={false} className="w-80">
//             <AlertIcon>
//               <RiCheckboxCircleFill />
//             </AlertIcon>
//             <AlertTitle>SEO Page deleted successfully</AlertTitle>
//           </Alert>
//         ),
//         {
//           position: TOASTER_POSITION,
//         },
//       );
//       console.log('SEO Page deleted:', seoPageToDelete.id);
//     } catch (error) {
//       console.error('Failed to delete seo page:', error);
//       toast.custom(
//         (t) => (
//           <Alert variant="mono" icon="error" close={false} className="w-80">
//             <AlertIcon>
//               <RiErrorWarningFill />
//             </AlertIcon>
//             <AlertTitle>Failed to delete SEO Page</AlertTitle>
//           </Alert>
//         ),
//         { position: TOASTER_POSITION },
//       );
//     } finally {
//       setIsDeletingSeoPage(false);
//       setSeoPageToDelete(null);
//       setConfirmDeleteOpen(false);
//     }
//   };

//   // --- Filtering Logic ---
//   const filteredSeoPageData = useMemo(() => {
//     let filtered = seoPageEntries;

//     // Apply search query filter
//     if (seoPageSearchQuery) {
//       const searchLower = seoPageSearchQuery.toLowerCase();
//       filtered = filtered.filter(
//         (item) =>
//           item.name.toLowerCase().includes(searchLower) ||
//           item.status.toLowerCase().includes(searchLower),
//       );
//     }
//     // Apply status filter based on selectedSeoPageStatuses array
//     if (selectedSeoPageStatuses.length > 0) {
//       filtered = filtered.filter((item) =>
//         selectedSeoPageStatuses.includes(item.status),
//       );
//     }

//     return filtered;
//   }, [seoPageSearchQuery, selectedSeoPageStatuses, seoPageEntries]);

//   // Count statuses for filter badges and checkboxes
//   const statusCounts = useMemo(() => {
//     return seoPageEntries.reduce((acc, item) => {
//       const status = item.status;
//       acc[status] = (acc[status] || 0) + 1;
//       return acc;
//     }, {});
//   }, [seoPageEntries]);

//   // Handle status filter changes for checkboxes
//   const handleStatusChange = (checked, value) => {
//     setSelectedSeoPageStatuses((prev = []) =>
//       checked ? [...prev, value] : prev.filter((v) => v !== value),
//     );
//   };

//   // Handle resetting all filters
//   const handleResetFilters = () => {
//     setSeoPageSearchQuery('');
//     setSelectedSeoPageStatuses([]);
//   };

//   // --- Table Columns Definition ---
//   const columns = useMemo(
//     () => [
//       {
//         header: '#',
//         size: 25,
//         cell: ({ row, table }) => {
//           const index = table.getSortedRowModel().rows.indexOf(row);
//           return (
//             <span className="text-sm font-medium text-mono">
//               {index + 1 + pagination.pageIndex * pagination.pageSize}
//             </span>
//           );
//         },
//       },
//       {
//         id: 'name',
//         accessorKey: 'name',
//         accessorFn: (row) => row.name,
//         header: 'Page Name',
//         size: 200,
//         cell: ({ row }) => (
//           <span className="text-sm font-medium capitalize text-mono hover:text-primary-active">
//             {row.original.name}
//           </span>
//         ),
//         meta: {
//           cellClassName: '',
//         },
//       },
//       {
//         id: 'status',
//         accessorKey: 'status',
//         accessorFn: (row) => row.status,
//         header: 'Status',
//         size: 80,
//         cell: ({ row }) => (
//           <span
//             className={`text-sm font-medium ${
//               row.original.status === 'active'
//                 ? 'text-green-500'
//                 : 'text-red-500'
//             }`}
//           >
//             {row.original.status}
//           </span>
//         ),
//         meta: {
//           cellClassName: '',
//         },
//       },
//       {
//         id: 'actions',
//         header: 'Actions',
//         size: 50,
//         cell: ({ row }) => (
//           <>
//             <Button
//               size="sm"
//               className="mx-2 my-0"
//               variant="outline"
//               onClick={() => handleEditSeoPageClick(row.original)}
//             >
//               <Pencil />
//             </Button>
//             <Button
//               className="mx-2 my-0"
//               size="sm"
//               variant="outline"
//               onClick={() => triggerDeleteSeoPage(row.original)}
//             >
//               <Trash />
//             </Button>
//           </>
//         ),
//         meta: {
//           headerClassName: '',
//         },
//       },
//     ],
//     [pagination],
//   );

//   const table = useReactTable({
//     data: filteredSeoPageData,
//     columns,
//     pageCount: Math.ceil(
//       (filteredSeoPageData?.length || 0) / pagination.pageSize,
//     ),
//     getRowId: (row) => String(row.id),
//     state: {
//       pagination,
//       rowSelection,
//       globalFilter: seoPageSearchQuery,
//     },
//     onPaginationChange: setPagination,
//     onRowSelectionChange: setRowSelection,
//     getCoreRowModel: getCoreRowModel(),
//   });

//   return (
//     <>
//       <Container className="pb-3">
//         <Toolbar>
//           <ToolbarHeading>
//             <ToolbarTitle>SEO Pages</ToolbarTitle>
//             <Breadcrumb>
//               <BreadcrumbList>
//                 <BreadcrumbItem>
//                   <BreadcrumbLink href="/">Home</BreadcrumbLink>
//                 </BreadcrumbItem>
//                 <BreadcrumbSeparator />
//                 <BreadcrumbItem>
//                   <BreadcrumbPage>SEO Page Management</BreadcrumbPage>
//                 </BreadcrumbItem>
//               </BreadcrumbList>
//             </Breadcrumb>
//           </ToolbarHeading>
//           <ToolbarActions></ToolbarActions>
//         </Toolbar>
//       </Container>
//       <Container>
//         <DataGrid
//           table={table}
//           recordCount={filteredSeoPageData?.length || 0}
//           tableLayout={{
//             cellBorder: true,
//           }}
//         >
//           <Card>
//             <CardHeader>
//               <CardHeading>
//                 <div className="flex items-center gap-2.5">
//                   {/* Search Input */}
//                   <div className="relative">
//                     <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
//                     <Input
//                       placeholder="Search.."
//                       value={seoPageSearchQuery}
//                       onChange={(e) => setSeoPageSearchQuery(e.target.value)}
//                       className="ps-9 w-40"
//                     />
//                     {seoPageSearchQuery.length > 0 && (
//                       <Button
//                         mode="icon"
//                         variant="ghost"
//                         className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
//                         onClick={() => setSeoPageSearchQuery('')}
//                       >
//                         <X />
//                       </Button>
//                     )}
//                   </div>

//                   {/* Status Filter using Popover and Checkboxes */}
//                   <Popover>
//                     <PopoverTrigger asChild>
//                       <Button variant="outline">
//                         <Filter className="mr-2 h-4 w-4" />
//                         Status
//                         {selectedSeoPageStatuses.length > 0 && (
//                           <Badge size="sm" appearance="stroke" className="ml-2">
//                             {selectedSeoPageStatuses.length}
//                           </Badge>
//                         )}
//                       </Button>
//                     </PopoverTrigger>
//                     <PopoverContent className="w-40 p-3" align="start">
//                       <div className="space-y-3">
//                         <div className="text-xs font-medium text-muted-foreground">
//                           Status Filter
//                         </div>
//                         <div className="space-y-3">
//                           {/* 'All' checkbox */}
//                           <div className="flex items-center gap-2.5">
//                             <Checkbox
//                               id="status-all"
//                               checked={selectedSeoPageStatuses.length === 0}
//                               onCheckedChange={(checked) => {
//                                 if (checked) setSelectedSeoPageStatuses([]);
//                               }}
//                             />
//                             <Label
//                               htmlFor="status-all"
//                               className="grow flex items-center justify-between font-normal gap-1.5"
//                             >
//                               All
//                               <span className="text-muted-foreground">
//                                 {seoPageEntries.length}
//                               </span>
//                             </Label>
//                           </div>
//                           {/* Individual status checkboxes */}
//                           {Object.keys(statusCounts).map((status) => (
//                             <div
//                               key={status}
//                               className="flex items-center gap-2.5"
//                             >
//                               <Checkbox
//                                 id={`status-${status}`}
//                                 checked={selectedSeoPageStatuses.includes(
//                                   status,
//                                 )}
//                                 onCheckedChange={(checked) =>
//                                   handleStatusChange(checked === true, status)
//                                 }
//                               />
//                               <Label
//                                 htmlFor={`status-${status}`}
//                                 className="grow flex items-center justify-between font-normal gap-1.5"
//                               >
//                                 {status === 'active' ? 'Active' : 'Inactive'}
//                                 <span className="text-muted-foreground">
//                                   {statusCounts[status]}
//                                 </span>
//                               </Label>
//                             </div>
//                           ))}
//                         </div>
//                       </div>
//                     </PopoverContent>
//                   </Popover>

//                   {/* Reset Filters Button */}
//                   <Button
//                     variant="outline"
//                     size="sm"
//                     className="h-8 px-3"
//                     onClick={handleResetFilters}
//                     disabled={
//                       seoPageSearchQuery === '' &&
//                       selectedSeoPageStatuses.length === 0
//                     }
//                   >
//                     <RotateCcw className="h-4 w-4" />
//                   </Button>
//                 </div>
//               </CardHeading>
//               <Button variant="primary" onClick={handleAddSeoPageClick}>
//                 <Plus className="mr-2 h-4 w-4" />
//                 Add New SEO Page
//               </Button>
//             </CardHeader>
//             <CardTable>
//               <ScrollArea>
//                 <DataGridTable />
//                 <ScrollBar orientation="horizontal" />
//               </ScrollArea>
//             </CardTable>
//             <CardFooter>
//               <DataGridPagination />
//             </CardFooter>
//           </Card>
//         </DataGrid>
//       </Container>

//       {/* Single SEO Page Add/Edit Modal */}
//       <SeoPageFormModal
//         isOpen={isSeoPageFormModalOpen}
//         onClose={handleCloseSeoPageFormModal}
//         onSubmit={handleSaveSeoPage}
//         initialData={selectedSeoPage}
//         isLoading={isSavingSeoPage}
//       />

//       {/* Reusable Delete Confirmation Dialog */}
//       <ConfirmDismissDialog
//         open={confirmDeleteOpen}
//         onOpenChange={setConfirmDeleteOpen}
//         onConfirm={handleConfirmDeleteSeoPage}
//         onCancel={() => {
//           setConfirmDeleteOpen(false);
//           setSeoPageToDelete(null);
//         }}
//         title="Delete SEO Page?"
//         description={`Are you sure you want to delete the SEO page "${seoPageToDelete?.name}"? This action cannot be undone.`}
//         confirmText="Yes, Delete!"
//         isLoading={isDeletingSeoPage}
//       />
//     </>
//   );
// };

// export default SeoPageManagement;
// 

import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Container } from "@/components/common/container"
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar"
import SeoPageList from "./components/seopage-list"

// Metadata for SEO
export const metadata = {
  title: "SEO Page Management",
  description: "Manage SEO pages and their statuses.",
}

export default async function Page() {
  return (
    <>
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>SEO Page Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>SEO Pages</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>

      {/* Second Container - Data Component (Client-side rendered) */}
      <Container>
        <SeoPageList />
      </Container>
    </>
  )
}