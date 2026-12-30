'use client';

import { useEffect } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
// React Hook Form imports
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
// Zod schema import
import { PermissionSchema } from '../schemas/permissionSchema';

/**
 * Permission Add Modal Component
 * Handles form for creating new permissions
 *
 * @param {boolean} isOpen - Modal visibility state
 * @param {Function} onClose - Function to close modal
 * @param {Function} onSubmit - Function to handle form submission
 * @param {boolean} isLoading - Loading state for form submission
 */
const PermissionAddModal = ({
  isOpen,
  onClose,
  onSubmit,
  isLoading,
  resetFilters,
}) => {
  // Form configuration with Zod validation
  const form = useForm({
    resolver: zodResolver(PermissionSchema),
    defaultValues: {
      panelName: '',
      displayTabName: '',
      // tabName: "",
    },
    mode: 'onChange', // Validate on change for better UX
  });

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      form.reset();
      form.clearErrors();
    }
  }, [isOpen, form]);

  /**
   * Handle form submission
   * @param {Object} data - Form data
   */
  const handleFormSubmit = async (data) => {
    console.log(' Form submitted with data:', data);
    try {
      await onSubmit(data);
    } catch (err) {
      console.error(' Form submission failed:', err);
    }
    resetFilters();
  };

  /**
   * Handle modal open/close state changes
   * @param {boolean} open - New open state
   */
  const handleOpenChange = (open) => {
    if (!open) {
      onClose();
      form.reset();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add New Permission</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleFormSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
              {/* Panel Selection Field */}
              <FormField
                control={form.control}
                name="panelName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Select Panel<span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={(value) => {
                        field.onChange(value);
                      }}
                      value={field.value}
                      disabled={isLoading}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select Panel" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Dashboard">Dashboard</SelectItem>
                        <SelectItem value="User Management">
                          User Management
                        </SelectItem>
                        <SelectItem value="Content Management">
                          Content Management
                        </SelectItem>
                        <SelectItem value="Website Management">
                          Website Management
                        </SelectItem>
                        <SelectItem value="Other Management">
                          Other Management
                        </SelectItem>
                        <SelectItem value="SEO Management">
                          SEO Management
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Display Name Field */}
              <FormField
                control={form.control}
                name="displayTabName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tab Name<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Office Users, Roles"
                        {...field}
                        disabled={isLoading}
                        onChange={(e) => {
                          field.onChange(e);
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Tab URL Field */}
              {/* <FormField
                control={form.control}
                name="tabName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Tab Name<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g., Office Users, Roles"
                        {...field}
                        disabled={isLoading}
                        onChange={(e) => {
                          field.onChange(e)
                        }}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
            </div>

            <DialogFooter>
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  className="min-w-[74px]"
                >
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={!form.formState.isValid || isLoading}
                className="min-w-[74px]"
              >
                {isLoading && <Spinner className="animate-spin mr-2" />}
                {isLoading ? 'Adding...' : 'Add Permission'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default PermissionAddModal;
