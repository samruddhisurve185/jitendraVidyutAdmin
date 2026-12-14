"use client"

import { useMemo, useState,useEffect,useRef } from "react"
import { getCoreRowModel, useReactTable } from "@tanstack/react-table"
import { Plus, RotateCcw, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardFooter, CardHeader, CardHeading, CardTable } from "@/components/ui/card"
import { DataGrid } from "@/components/ui/data-grid"
import { DataGridPagination } from "@/components/ui/data-grid-pagination"
import { DataGridTable } from "@/components/ui/data-grid-table"
import { Input } from "@/components/ui/input"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { Skeleton } from "@/components/ui/skeleton"
import PermissionAddModal from "./permissionaddmodal"
import { useGetPermissions, useCreatePermission } from "@/data/permissions-api"

/**
 * Helper function to format creation date
//  * @param {string} dateString - ISO date string
//  * @returns {string} Formatted date string
 */
// const formatCreatedDate = (dateString) => {
//   const date = new Date(dateString)
//   const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
//   const day = date.getDate()
//   const month = months[date.getMonth()]
//   const year = date.getFullYear()
//   let hours = date.getHours()
//   const minutes = date.getMinutes()
//   const ampm = hours >= 12 ? "pm" : "am"
//   hours = hours % 12
//   hours = hours ? hours : 12
//   const minutesFormatted = minutes < 10 ? "0" + minutes : minutes

//   return `${day} ${month}, ${year}, ${hours}:${minutesFormatted} ${ampm}`
// }

/**
 * Main Permission List Component - Client Side
 * Handles data fetching, table rendering, and user interactions
 */
const PermissionList = () => {

  // State management for pagination
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  })

  // State for search functionality
  const [searchQuery, setSearchQuery] = useState("")

  // State for modal visibility
  const [isPermissionAddModalOpen, setIsPermissionAddModalOpen] = useState(false)


  // API hooks for data fetching and mutations
  const { data, isLoading } = useGetPermissions({
    page: pagination.pageIndex + 1, // API expects 1-based pagination
    limit: pagination.pageSize,
    searchQuery,
  })

  const createPermissionMutation = useCreatePermission()

  /**
   * Handle opening the add permission modal
   */
  const handleAddPermissionClick = () => {
    setIsPermissionAddModalOpen(true)
  }

  /**
   * Handle closing the add permission modal
   */
  const handleClosePermissionAddModal = () => {
    setIsPermissionAddModalOpen(false)
  }

  /**
   * Handle saving new permission
   * @param {Object} permissionData - Form data from modal
   */
  const handleSavePermission = async (permissionData) => {
    console.log(" Saving permission:", permissionData)
    try {
      await createPermissionMutation.mutateAsync(permissionData)
      handleClosePermissionAddModal()
    } catch (error) {
      console.error("Failed to save permission:", error)
      // Error handling is done in the mutation hook
    }
  }

  /**
   * Reset all filters and search
   */
  const handleResetFilters = () => {
    setSearchQuery("")
    setPagination({ ...pagination, pageIndex: 0 })
  }

  // Table columns definition with skeleton loading states
  const columns = useMemo(
    () => [
      {
        id: "panelName",
        accessorKey: "panelName",
        header: "Panel Name",
        size: 200,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono hover:text-primary-active">{row.original.panelName}</span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />, // Loading skeleton
        },
      },
      {
        id: "displayTabName",
        accessorKey: "displayTabName",
        header: "Tab Name",
        size: 200,
        cell: ({ row }) => <span className="text-sm font-medium text-mono">{row.original.displayTabName}</span>,
        meta: {
          skeleton: <Skeleton className="h-4 w-32" />, // Loading skeleton
        },
      },
      // {
      //   id: "tabName",
      //   accessorKey: "tabName",
      //   header: "Tab Name",
      //   size: 180,
      //   cell: ({ row }) => <span className="text-sm font-medium text-mono">{row.original.tabName}</span>,
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-28" />, // Loading skeleton
      //   },
      // },
      // {
      //   id: "createdAt",
      //   accessorKey: "createdAt",
      //   header: "Created Date",
      //   size: 180,
      //   cell: ({ row }) => (
      //     <span className="text-sm font-medium text-mono">{formatCreatedDate(row.original.createdAt)}</span>
      //   ),
      //   meta: {
      //     skeleton: <Skeleton className="h-4 w-32" />, // Loading skeleton
      //   },
      // },
    ],
    [], // No dependencies - columns are static
  )

  // React Table configuration
  const table = useReactTable({
    data: data?.data || [], // Use API data or empty array
    columns,
    pageCount: Math.ceil((data?.pagination?.total || 0) / pagination.pageSize),
    getRowId: (row) => row._id, // Use MongoDB _id as row identifier
    state: {
      pagination,
    },
    onPaginationChange: setPagination,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true, // Server-side pagination
    manualFiltering: true, // Server-side filtering
  })

  /**
   * DataGrid Toolbar Component
   * Contains search input, filters, and action buttons
   */
  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery);
  const inputRef = useRef(null); // Add this ref

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue !== searchQuery) {
        setSearchQuery(inputValue);
        setPagination(prev => ({ ...prev, pageIndex: 0 }));
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [inputValue, searchQuery]); // Add searchQuery to dependencies

  // Keep focus on input after search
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
              ref={inputRef} // Add the ref here
              placeholder="Search Permissions..."
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isLoading}
              className="ps-9 w-64"
            />
            {inputValue.length > 0 && (
              <Button
                mode="icon"
                variant="ghost"
                className="absolute end-1.5 top-1/2 -translate-y-1/2 h-6 w-6"
                onClick={() => {
                  setSearchQuery("");
                  setInputValue("");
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
            onClick={() => {
              setSearchQuery("");
              setInputValue("");
            }}
            disabled={inputValue === ""}
          >
            <RotateCcw className="h-4 w-4" />
          </Button>
        </div>
      </CardHeading>
      <Button variant="primary" onClick={handleAddPermissionClick} disabled={isLoading}>
        <Plus className="mr-2 h-4 w-4" />
        Add New Permission
      </Button>
    </CardHeader>
    )
  }

  

  return (
    <>
      {/* Main Data Grid */}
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

      {/* Add Permission Modal */}
      <PermissionAddModal
        isOpen={isPermissionAddModalOpen}
        onClose={handleClosePermissionAddModal}
        onSubmit={handleSavePermission}
        isLoading={createPermissionMutation.isPending}
        resetFilters={handleResetFilters}
      />
    </>
  )
}

export default PermissionList
