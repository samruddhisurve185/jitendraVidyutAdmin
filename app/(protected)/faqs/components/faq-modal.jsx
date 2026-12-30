'use client';

import { useEffect, useState } from 'react';
import {
  useCreateFaq,
  useGetFaqBlogOptions,
  useGetFaqCaseStudyOptions,
  useGetFaqServiceOptions,
  useUpdateFaq,
} from '@/data/faq-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { Check, ChevronDown, PlusCircle } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Button } from '@/components/ui/button';
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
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
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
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
  const [targetOpen, setTargetOpen] = useState(false);
  const createFaqMutation = useCreateFaq();
  const updateFaqMutation = useUpdateFaq();
  const isLoading = createFaqMutation.isPending || updateFaqMutation.isPending;
  const { permissions } = usePermission();
  const canUpdate = permissions.includes('update-contentmanagement-faqs');
  const canAdd = permissions.includes('add-contentmanagement-faqs');
  const canAddService = permissions.includes('add-websitemanagement-services');
  const canAddBlog = permissions.includes('add-contentmanagement-blogs');
  const canAddCaseStudy = permissions.includes(
    'add-websitemanagement-casestudies',
  );

  const form = useForm({
    resolver: zodResolver(FaqSchema),
    defaultValues: {
      question: '',
      answer: '',
      sequence: '',
      status: 'active',
      faqType: 'general',
      fieldId: '',
    },
    mode: 'onChange',
  });

  const faqType = form.watch('faqType');
  const fieldId = form.watch('fieldId');

  const {
    data: serviceOptions = [],
    isLoading: isServicesLoading,
    refetch: refetchServices,
  } = useGetFaqServiceOptions();
  const {
    data: blogOptions = [],
    isLoading: isBlogsLoading,
    refetch: refetchBlogs,
  } = useGetFaqBlogOptions();
  const {
    data: caseStudyOptions = [],
    isLoading: isCaseStudiesLoading,
    refetch: refetchCaseStudies,
  } = useGetFaqCaseStudyOptions();

  const targetOptions =
    faqType === 'service'
      ? serviceOptions
      : faqType === 'blog'
        ? blogOptions
        : faqType === 'casestudy'
          ? caseStudyOptions
          : [];
  const isTargetLoading =
    faqType === 'service'
      ? isServicesLoading
      : faqType === 'blog'
        ? isBlogsLoading
        : faqType === 'casestudy'
          ? isCaseStudiesLoading
          : false;
  const selectedTargetItem = targetOptions.find(
    (item) => String(item._id) === String(fieldId),
  );
  const selectedTargetName =
    selectedTargetItem?.title || selectedTargetItem?.name || '';

  useEffect(() => {
    const handleFocus = () => {
      refetchServices();
      refetchBlogs();
      refetchCaseStudies();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetchServices, refetchBlogs, refetchCaseStudies]);

  useEffect(() => {
    if (!open) return;

    if (isEditMode && faq) {
      const validTypes = ['home', 'general', 'service', 'blog', 'casestudy'];
      const initialFaqType = validTypes.includes(faq.type)
        ? faq.type
        : faq.isGeneral
          ? 'general'
          : 'home';

      form.reset({
        question: faq.question || '',
        answer: faq.answer || '',
        sequence: faq.sequence || '',
        status: faq.status ? 'active' : 'inactive',
        faqType: initialFaqType,
        fieldId:
          ['service', 'blog', 'casestudy'].includes(initialFaqType) &&
          faq.fieldId
            ? String(faq.fieldId)
            : '',
      });
      return;
    }

    form.reset({
      question: '',
      answer: '',
      sequence: '',
      status: 'active',
      faqType: 'general',
      fieldId: '',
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
        fieldId: ['service', 'blog', 'casestudy'].includes(values.faqType)
          ? values.fieldId || null
          : null,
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
                          step={1}
                          placeholder="Enter Sequence"
                          disabled={isLoading}
                          onKeyDown={(e) => {
                            if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) {
                              e.preventDefault();
                            }
                          }}
                          onChange={(event) => {
                            const value = event.target.value.replace(/\D/g, '');
                            field.onChange(value === '' ? '' : parseInt(value, 10));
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
                        onValueChange={(val) => {
                          field.onChange(val);
                          form.setValue('fieldId', '', { shouldValidate: true });
                        }}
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
                          <SelectItem value="casestudy">Case Study</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {['service', 'blog', 'casestudy'].includes(faqType) && (
                <div className="col-span-12">
                  <FormField
                    control={form.control}
                    name="fieldId"
                    render={({ field }) => {
                      const labelSingular =
                        faqType === 'service'
                          ? 'Service'
                          : faqType === 'blog'
                            ? 'Blog'
                            : 'Case Study';
                      const labelPlural =
                        faqType === 'service'
                          ? 'Services'
                          : faqType === 'blog'
                            ? 'Blogs'
                            : 'Case Studies';
                      const canAddTarget =
                        faqType === 'service'
                          ? canAddService
                          : faqType === 'blog'
                            ? canAddBlog
                            : canAddCaseStudy;
                      const addTargetUrl =
                        faqType === 'service'
                          ? '/services/add'
                          : faqType === 'blog'
                            ? '/blogs/add'
                            : '/casestudies/add';

                      return (
                        <FormItem>
                          <FormLabel>
                            {labelSingular}{' '}
                            <span className="text-red-500">*</span>
                          </FormLabel>
                          <Popover
                            open={targetOpen}
                            onOpenChange={setTargetOpen}
                          >
                            <PopoverTrigger asChild>
                              <FormControl>
                                <Button
                                  type="button"
                                  variant="outline"
                                  role="combobox"
                                  disabled={isLoading || isTargetLoading}
                                  className={cn(
                                    'w-full justify-between font-normal overflow-hidden',
                                    !field.value && 'text-muted-foreground',
                                  )}
                                >
                                  <span className="truncate">
                                    {isTargetLoading
                                      ? `Loading ${labelPlural.toLowerCase()}...`
                                      : selectedTargetName ||
                                        `Select ${labelSingular}`}
                                  </span>
                                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[360px] p-0"
                              align="start"
                              side="bottom"
                              sideOffset={4}
                              avoidCollisions={false}
                            >
                              <Command>
                                <CommandInput
                                  placeholder={`Search ${labelPlural}...`}
                                  className="h-9"
                                />
                                <CommandList className="max-h-[200px] overflow-y-auto overscroll-contain">
                                  <ScrollArea>
                                    <CommandEmpty className="py-6 text-center text-sm">
                                      No {labelSingular.toLowerCase()} found.
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {canAddTarget && (
                                        <CommandItem
                                          onSelect={() => {
                                            window.open(
                                              addTargetUrl,
                                              '_blank',
                                              'noopener,noreferrer',
                                            );
                                            setTargetOpen(false);
                                          }}
                                          className="text-primary cursor-pointer"
                                        >
                                          <PlusCircle className="mr-2 h-4 w-4" />
                                          Add New
                                        </CommandItem>
                                      )}
                                      {targetOptions.map((item) => {
                                        const itemLabel =
                                          item.title || item.name || '';
                                        return (
                                          <CommandItem
                                            value={itemLabel}
                                            key={item._id}
                                            onSelect={() => {
                                              form.setValue(
                                                'fieldId',
                                                String(item._id),
                                                { shouldValidate: true },
                                              );
                                              setTargetOpen(false);
                                            }}
                                          >
                                            <Check
                                              className={cn(
                                                'mr-2 h-4 w-4 text-primary shrink-0',
                                                String(item._id) ===
                                                  String(field.value)
                                                  ? 'opacity-100'
                                                  : 'opacity-0',
                                              )}
                                            />
                                            <span className="truncate">
                                              {itemLabel}
                                            </span>
                                          </CommandItem>
                                        );
                                      })}
                                    </CommandGroup>
                                  </ScrollArea>
                                </CommandList>
                              </Command>
                            </PopoverContent>
                          </Popover>
                          <FormMessage />
                        </FormItem>
                      );
                    }}
                  />
                </div>
              )}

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
