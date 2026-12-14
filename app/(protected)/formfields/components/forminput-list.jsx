'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { useDeleteFormInput, useGetFormInputs } from '@/data/form-input-api'
import { getCoreRowModel, useReactTable } from '@tanstack/react-table'
import { Filter, Plus, RotateCcw, Search, Trash, X,Pencil } from 'lucide-react'
import dynamic from 'next/dynamic'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardFooter, CardHeader, CardHeading, CardTable } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { ConfirmDismissDialog } from '@/components/common/confirm-dismiss-dialog'
import { DataGrid } from '@/components/ui/data-grid'
import { DataGridPagination } from '@/components/ui/data-grid-pagination'
import { DataGridTable } from '@/components/ui/data-grid-table'
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { ScrollArea, ScrollBar } from '@/components/ui/scroll-area'
import { Skeleton } from '@/components/ui/skeleton'
import FormInputModal from './forminputmodal'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
const FormInputList = () => {
  const [pagination, setPagination] = useState({
    pageIndex: 0,
    pageSize: 10,
  })
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedStatuses, setSelectedStatuses] = useState([])
  const [modalOpen, setModalOpen] = useState(false)
  const [modalMode, setModalMode] = useState('add')
  const [selectedInput, setSelectedInput] = useState(null)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [inputToDelete, setInputToDelete] = useState(null)

  const { data, isLoading } = useGetFormInputs({
    page: pagination.pageIndex + 1,
    limit: pagination.pageSize,
    searchQuery,
    statusFilters: selectedStatuses,
  })

  const deleteMutation = useDeleteFormInput()

  const handleOpenAddModal = () => {
    setSelectedInput(null)
    setModalMode('add')
    setModalOpen(true)
  }
  const handleOpenEditModal = (input) => {
    setSelectedInput(input)
    setModalMode('edit')
    setModalOpen(true)
  }

  const handleDeleteInput = async () => {
    if (!inputToDelete) return
    try {
      await deleteMutation.mutateAsync(inputToDelete._id)
      setDeleteConfirmOpen(false)
      setInputToDelete(null)
    } catch (error) {
      console.error('Failed to delete form input:', error)
    }
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedStatuses([])
    setPagination({ ...pagination, pageIndex: 0 })
  }

  const handleStatusChange = (checked, value) => {
    setSelectedStatuses((prev) =>
      checked ? [...prev, value] : prev.filter((v) => v !== value),
    )
    setPagination({ ...pagination, pageIndex: 0 })
  }

  const formatStatus = (status) => {
    return status ? 'Active' : 'Inactive'
  }

  const columns = useMemo(
    () => [
      {
        header: '#',
        size: 40,
        cell: ({ row, table }) => {
          const index = table.getSortedRowModel().rows.indexOf(row)
          return (
            <span className="text-sm font-medium text-mono">
              {index + 1 + pagination.pageIndex * pagination.pageSize}
            </span>
          )
        },
        meta: {
          skeleton: <Skeleton className="h-4 w-8" />,
        },
      },
      {
        id: 'name',
        accessorKey: 'name',
        header: 'Name',
        size: 200,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.name}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-48" />,
        },
      },
      {
        id: 'icon',
        accessorKey: 'icon',
        header: 'Icon Name',
        size: 120,
        cell: ({ row }) => (
          <span className="text-sm font-medium text-mono">
            {row.original.icon}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-24" />,
        },
      },
      {
        id: 'icon_display',
        header: 'Icon Display',
        size: 70,
        cell: ({ row }) => (
          <div className="flex items-center justify-center">
            <DynamicIcon 
              iconName={row.original.icon} 
              size={18} 
              className="text-gray-700" 
            />
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-5 w-5 mx-auto" />,
        },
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
        meta: {
          skeleton: <Skeleton className="h-4 w-12" />,
        },
      },
      {
        id: 'status',
        accessorKey: 'status',
        header: 'Status',
        size: 80,
        cell: ({ row }) => (
          <span className={`text-sm font-medium ${row.original.status ? 'text-green-500' : 'text-red-500'}`}>
            {formatStatus(row.original.status)}
          </span>
        ),
        meta: {
          skeleton: <Skeleton className="h-4 w-16" />,
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 100,
        cell: ({ row }) => (
          <div className="flex items-center space-x-2">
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
                setInputToDelete(row.original)
                setDeleteConfirmOpen(true)
              }}
              className="h-8 w-8 p-0"
            >
              <Trash className="h-4 w-4" />
            </Button>
          </div>
        ),
        meta: {
          skeleton: <Skeleton className="h-8 w-20" />,
        },
      },
    ],
    [pagination.pageIndex, pagination.pageSize],
  )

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
  })

  const DataGridToolbar = () => {
    const [inputValue, setInputValue] = useState(searchQuery)
    const inputRef = useRef(null)

    useEffect(() => {
      const timer = setTimeout(() => {
        if (inputValue !== searchQuery) {
          setSearchQuery(inputValue)
          setPagination((prev) => ({ ...prev, pageIndex: 0 }))
        }
      }, 500)

      return () => clearTimeout(timer)
    }, [inputValue, searchQuery])

    useEffect(() => {
      if (inputRef.current) {
        inputRef.current.focus()
      }
    }, [searchQuery])

    return (
      <CardHeader>
        <CardHeading>
          <div className="flex items-center gap-2.5">
            <div className="relative">
              <Search className="size-4 text-muted-foreground absolute start-3 top-1/2 -translate-y-1/2" />
              <Input
                ref={inputRef}
                placeholder="Search form inputs..."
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
                    setSearchQuery('')
                    setInputValue('')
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
                          checked={selectedStatuses.includes(status.toLowerCase())}
                          onCheckedChange={(checked) =>
                            handleStatusChange(checked === true, status.toLowerCase())
                          }
                        />
                        <Label htmlFor={`status-${status}`} className="grow font-normal">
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

        <Button variant="primary" onClick={handleOpenAddModal} disabled={isLoading}>
          <Plus className="mr-2 h-4 w-4" />
          Add New Input
        </Button>
      </CardHeader>
    )
  }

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

      <FormInputModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        input={selectedInput}
        mode={modalMode}
        resetFilters={handleResetFilters}
      />

      <ConfirmDismissDialog
        open={deleteConfirmOpen}
        onOpenChange={setDeleteConfirmOpen}
        onConfirm={handleDeleteInput}
        onCancel={() => {
          setDeleteConfirmOpen(false)
          setInputToDelete(null)
        }}
        title="Delete Form Input?"
        description={`Are you sure you want to delete "${inputToDelete?.name}"? `}
        confirmText="Yes, Delete!"
        isLoading={deleteMutation.isPending}
      />
    </>
  )
}

export default FormInputList