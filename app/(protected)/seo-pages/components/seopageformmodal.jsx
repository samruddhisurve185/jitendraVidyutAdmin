'use client';

import { useEffect } from 'react';
import { useCreateSeoPage, useUpdateSeoPage } from '@/data/seopage-api';
import { zodResolver } from '@hookform/resolvers/zod';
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
import { SEOPageSchema } from '../schemas/seopageSchema';

const SeoPageFormModal = ({ open, onClose, seoPage, mode = 'add' }) => {
  const createSeoPage = useCreateSeoPage();
  const updateSeoPage = useUpdateSeoPage();
  const isEditMode = mode === 'edit';
  const isLoading = createSeoPage.isPending || updateSeoPage.isPending;

  const form = useForm({
    resolver: zodResolver(SEOPageSchema),
    defaultValues: {
      name: '',
      status: 'active',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open) {
      if (isEditMode && seoPage) {
        form.reset({
          name: seoPage.name,
          status: seoPage.status ? 'active' : 'inactive',
        });
      } else {
        form.reset({
          name: '',
          status: 'active',
        });
      }
    }
  }, [open, seoPage, isEditMode, form]);

  const onSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateSeoPage.mutateAsync({
          id: seoPage._id,
          ...values,
        });
      } else {
        await createSeoPage.mutateAsync(values);
      }
      onClose();
    } catch (error) {
      console.error('Failed to save SEO page:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? <>Edit SEO Page</> : 'Add New SEO Page'}
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7">
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Page Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter page name"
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
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Status <span className="text-red-500">*</span>
                      </FormLabel>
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
              <Button
                type="submit"
                className="min-w-[74px]"
                disabled={!form.formState.isValid || isLoading}
              >
                {isLoading ? (
                  <>
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                    {isEditMode ? 'Saving...' : 'Adding...'}
                  </>
                ) : isEditMode ? (
                  'Save Changes'
                ) : (
                  'Add'
                )}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default SeoPageFormModal;
