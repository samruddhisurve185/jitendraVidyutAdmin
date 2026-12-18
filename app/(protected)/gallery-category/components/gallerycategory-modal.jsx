'use client';

import { useEffect } from 'react';
import {
  useCreateGalleryCategory,
  useUpdateGalleryCategory,
} from '@/data/gallerycategory-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { usePermission } from '@/hooks/use-permission';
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
import { Spinner } from '@/components/ui/spinners';
import { GalleryCategorySchema } from '../schemas/gallerycategorySchema';

const GalleryCategoryFormModal = ({
  open,
  resetFilters,
  onClose,
  onSuccess,
  category,
  mode = 'add',
}) => {
  const isEditMode = mode === 'edit';
  const createMutation = useCreateGalleryCategory();
  const updateMutation = useUpdateGalleryCategory();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(GalleryCategorySchema),
    defaultValues: {
      name: '',
      sequence: '',
    },
    mode: 'onChange',
  });

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canUpdate = permissions.includes(
    'update-websitemanagement-gallerycategories',
  );
  const canAdd = permissions.includes(
    'add-websitemanagement-gallerycategories',
  );

  useEffect(() => {
    if (open) {
      if (isEditMode && category) {
        form.reset({
          name: category.name || '',
          sequence: category.sequence || '',
        });
      } else {
        form.reset({
          name: '',
          sequence: '',
        });
      }
      form.clearErrors();
    }
  }, [open, category, isEditMode, form]);

  const handleSubmit = async (values) => {
    try {
      let result;
      if (isEditMode) {
        result = await updateMutation.mutateAsync({
          id: category._id,
          ...values,
        });
      } else {
        result = await createMutation.mutateAsync(values);
      }
      resetFilters?.();
      onSuccess?.(result?.data);
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit' : 'Add'} Gallery Category
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7">
                {/* Name Field */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Category Name"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="col-span-5">
                <FormField
                  control={form.control}
                  name="sequence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Sequence <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="Enter Sequence"
                          {...field}
                          disabled={isLoading}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          }}
                          onChange={(e) => {
                            const value = +e.target.value;
                            field.onChange(value);
                          }}
                          value={field.value === 0 ? '' : field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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
              {canAdd && !isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              )}
              {canUpdate && isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default GalleryCategoryFormModal;
