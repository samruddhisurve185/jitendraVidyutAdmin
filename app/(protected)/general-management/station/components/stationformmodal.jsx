'use client'
import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { StationSchema } from '../schemas/stationSchema'
import { Button } from '@/components/ui/button'
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogClose, DialogDescription } from '@/components/ui/dialog'
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { useCreateStation, useUpdateStation } from '@/data/station-api'
import { Spinner } from '@/components/ui/spinners'

const StationFormModal = ({ open, onClose,resetFilters, station, mode = 'add' }) => {
  const isEditMode = mode === 'edit'
  const createMutation = useCreateStation()
  const updateMutation = useUpdateStation()
  const isLoading = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(StationSchema),
    defaultValues: {
      name: '',
      status: 'active' // Default to active (matches FAQ)
    },
    mode: 'onChange'
  })

  // Reset form when opening/closing (matches FAQ pattern)
  useEffect(() => {
    if (open) {
      if (isEditMode && station) {
        // Convert API boolean status to UI string ("active"/"inactive")
        form.reset({
          name: station.name || '',
          status: station.status ? 'active' : 'inactive' // Critical conversion
        })
      } else {
        // Default values for add mode
        form.reset({
          name: '',
          status: 'active' // Default to active
        })
      }
    }
  }, [open, station, isEditMode, form])

  const handleSubmit = async (values) => {
    try {
      // Status conversion happens in the API hooks (matches FAQ pattern)
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: station._id,
          name: values.name,
          status: values.status // Will be converted to boolean in station-api.js
        })
      } else {
        await createMutation.mutateAsync({
          name: values.name,
          status: values.status // Will be converted to boolean in station-api.js
        })
      }
      resetFilters();
      onClose()
    } catch (error) {
      console.error('Operation failed:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Station</DialogTitle>
        </DialogHeader>
        <DialogDescription></DialogDescription>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name <span className="text-red-500">*</span></FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Station name"
                      {...field}
                      disabled={isLoading}
                      onChange={(e) => {
                        const value = e.target.value.replace(/[^A-Za-z ]/g, ''); // allows alphabets and space
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status <span className="text-red-500">*</span></FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    value={field.value}
                    disabled={isLoading}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isLoading} className="min-w-[74px]">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={!form.formState.isValid || isLoading}
                className="min-w-[74px]"
              >
                {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                {isLoading ? (isEditMode ? 'Saving...' : 'Adding...') : isEditMode ? 'save Changes' : 'Add Station'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default StationFormModal