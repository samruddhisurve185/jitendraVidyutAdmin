'use client';

import { useEffect } from 'react';
import { useCreateFaq, useUpdateFaq } from '@/data/faq-api';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Textarea } from '@/components/ui/textarea';
import { FaqSchema } from '../schemas/faqSchema';

const FaqFormModal = ({ open, onClose, faq, mode = 'add', resetFilters }) => {
  const isEditMode = mode === 'edit';
  const createFaqMutation = useCreateFaq();
  const updateFaqMutation = useUpdateFaq();
  const isLoading = createFaqMutation.isPending || updateFaqMutation.isPending;
  const { permissions } = usePermission();
  const canUpdate = permissions.includes('update-contentmanagement-faqs');
  const canAdd = permissions.includes('add-contentmanagement-faqs');

  const form = useForm({
    resolver: zodResolver(FaqSchema),
    defaultValues: {
      question: '',
      answer: '',
      sequence: '',
      status: 'active',
      faqType: 'general',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && faq) {
      const validTypes = ['home', 'general', 'service', 'blog'];
      const faqType = validTypes.includes(faq.type)
        ? faq.type
        : faq.isGeneral
          ? 'general'
          : 'home';

      form.reset({
        question: faq.question || '',
        answer: faq.answer || '',
        sequence: faq.sequence || '',
        status: faq.status ? 'active' : 'inactive',
        faqType,
      });
      return;
    }

    form.reset({
      question: '',
      answer: '',
      sequence: '',
      status: 'active',
      faqType: 'general',
    });
  }, [open, faq, isEditMode, form]);

  const handleSubmit = async (values) => {
    try {
      const submitData = {
        question: values.question,
        answer: values.answer,
        sequence: values.sequence,
        status: values.status,
        type: values.faqType,
        fieldId: null,
      };

      if (isEditMode) {
        await updateFaqMutation.mutateAsync({ id: faq._id, ...submitData });
      } else {
        await createFaqMutation.mutateAsync(submitData);
      }

      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('FAQ operation failed:', error);
    }
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        if (!isOpen) onClose();
      }}
    >
      <DialogContent className="w-full h-full max-w-none sm:max-w-4xl sm:h-auto sm:rounded-lg md:max-w-[600px] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} FAQ</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-8">
                <FormField
                  control={form.control}
                  name="question"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Question <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Question"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-4">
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
                            <SelectValue placeholder="Select Status" />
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
                          min={1}
                          max={999}
                          placeholder="Enter Sequence"
                          disabled={isLoading}
                          onChange={(event) => {
                            const value = event.target.value;
                            field.onChange(value === '' ? '' : parseInt(value));
                          }}
                          value={field.value === 0 ? '' : field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-7">
                <FormField
                  control={form.control}
                  name="faqType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        FAQ Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="home">Home</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                          <SelectItem value="service">Service</SelectItem>
                          <SelectItem value="blog">Blog</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12">
                <FormField
                  control={form.control}
                  name="answer"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Answer <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter Answer"
                          className="min-h-[120px]"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter className="mt-6">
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

export default FaqFormModal;
