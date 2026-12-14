'use client'

import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { FormInputSchema } from '../schemas/formInputSchema'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose
} from '@/components/ui/dialog'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage
} from '@/components/ui/form'
import { Input } from '@/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Spinner } from '@/components/ui/spinners'
import { useCreateFormInput, useUpdateFormInput } from '@/data/form-input-api'
import { DynamicIcon } from '@/components/ui/dynamic-icon'
const FormInputModal = ({ open, onClose, input, mode = 'add' }) => {
  const isEditMode = mode === 'edit'
  const createMutation = useCreateFormInput()
  const updateMutation = useUpdateFormInput()
  const isLoading = createMutation.isPending || updateMutation.isPending

  const form = useForm({
    resolver: zodResolver(FormInputSchema),
    defaultValues: {
      name: '',
      icon: '',
      sequence: '',
      status: 'active',
      regex: ''
    },
    mode: 'onChange',
  })

  useEffect(() => {
    if (open) {
      if (isEditMode && input) {
        form.reset({
          name: input.name || '',
          icon: input.icon || '',
          sequence: input.sequence || '',
          status: input.status ? 'active' : 'inactive',
          regex: input.regex || ''
        })
      } else {
        form.reset({
          name: '',
          icon: '',
          sequence: '',
          status: 'active',
          regex: ''
        })
      }
    }
  }, [open, input, isEditMode, form])

  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: input._id,
          ...values
        })
      } else {
        await createMutation.mutateAsync(values)
      }
      onClose()
    } catch (error) {
      console.error('Form input operation failed:', error)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Form Input</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Name <span className="text-red-500">*</span></FormLabel>
                  <FormControl>
                    <Input placeholder="Enter input name" {...field} disabled={isLoading} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="icon"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Icon Name <span className="text-red-500">*</span></FormLabel>
                  {/* <FormControl>
                    <Input 
                      placeholder="Enter icon name (e.g., TextIcon)" 
                      {...field} 
                      disabled={isLoading} 
                    />
                  </FormControl> */}
                  <FormControl>
        <div className="flex gap-2">
          <Input 
            placeholder="Enter icon name (e.g., search, user-plus)" 
            {...field} 
            disabled={isLoading} 
            className="flex-1"
          />
          <div className="flex items-center justify-center w-8 h-8 border rounded bg-gray-50">
            <DynamicIcon iconName={field.value} size={16} />
          </div>
        </div>
      </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="sequence"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sequence <span className="text-red-500">*</span></FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        max="999"
                        placeholder="Enter sequence"
                        {...field}
                        disabled={isLoading}
                        onChange={(e) => {
                          const value = +e.target.value
                          field.onChange(value)
                        }}
                        value={field.value === 0 ? '' : field.value}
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
                    <Select onValueChange={field.onChange} value={field.value} disabled={isLoading}>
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
            </div>

            <FormField
              control={form.control}
              name="regex"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Validation Regex</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter regex pattern (optional)"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isLoading}>
                  Cancel
                </Button>
              </DialogClose>
              <Button type="submit" disabled={!form.formState.isValid || isLoading}>
                {isLoading && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? (isEditMode ? 'Saving...' : 'Adding...') : isEditMode ? 'Save Changes' : 'Add feild'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

export default FormInputModal