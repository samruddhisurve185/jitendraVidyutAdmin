'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useGetServiceById,
  useGetServiceCategoryOptions,
  useGetServiceSubcategoryOptions,
  useUpdateService,
} from '@/data/service-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  Pencil,
  Plus,
  PlusCircle,
  Trash,
  X,
} from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { ServiceSchema } from '../schema/serviceSchema';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const MAX_SECTIONS = 20;
const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const isAcceptedImage = (file) => {
  if (!file) return false;
  if (ACCEPTED_IMAGE_MIME_TYPES.includes(file.type)) return true;
  return /\.(jpg|jpeg|png|webp)$/i.test(file.name);
};

const showErrorToast = (message) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="destructive" close={false}>
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION },
  );
};

const pickImageFile = (onPicked) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = ACCEPTED_IMAGE_EXTENSIONS;
  input.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isAcceptedImage(file)) {
      showErrorToast('Please select a valid .jpg, .jpeg, .png, or .webp image');
      return;
    }
    if (file.size > FILE_SIZES.IMAGE) {
      showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
      return;
    }
    onPicked(file, URL.createObjectURL(file));
  };
  input.click();
};

const emptyContentItem = (seq = 1) => ({
  title: '',
  subtitle: '',
  description: '',
  image: '',
  imageFile: null,
  previewUrl: '',
  imageAlt: '',
  removeImage: false,
  sequence: seq,
  status: true,
});

const emptySection = (seq = 1) => ({
  title: '',
  subtitle: '',
  description: '',
  image: '',
  imageFile: null,
  previewUrl: '',
  imageAlt: '',
  removeImage: false,
  sequence: seq,
  status: true,
  contents: [],
});

const emptyFaq = (seq = 1) => ({
  question: '',
  answer: '',
  sequence: seq,
  status: true,
});

const syncSectionsToCount = (current, targetCount) => {
  const count = Math.max(0, Math.min(MAX_SECTIONS, Number(targetCount) || 0));
  if (count === current.length) return current;
  if (count < current.length) return current.slice(0, count);
  const next = [...current];
  for (let i = current.length; i < count; i += 1) {
    next.push(emptySection(i + 1));
  }
  return next;
};

function PencilImageUpload({
  label,
  src,
  alt,
  disabled,
  onUpload,
  onRemove,
  sizeClass = 'h-28 w-28',
  fullWidth = false,
}) {
  const hasImage = Boolean(src);
  return (
    <div
      className={cn(
        'flex flex-col',
        fullWidth ? 'w-full items-start' : 'items-center',
      )}
    >
      {label ? <FormLabel className="mb-2 text-xs">{label}</FormLabel> : null}
      <div className={cn('relative', fullWidth && 'w-full')}>
        <div
          className={cn(
            sizeClass,
            fullWidth && 'w-full',
            'flex items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
            !hasImage && !disabled && 'cursor-pointer',
          )}
          onClick={hasImage || disabled ? undefined : onUpload}
        >
          {hasImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={src}
              alt={alt || label || 'Image'}
              className="h-full w-full object-cover"
            />
          ) : (
            <ImageIcon className="h-9 w-9 text-gray-400" />
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full p-0 bg-white border shadow-sm z-10"
          onClick={hasImage ? onRemove : onUpload}
          disabled={disabled}
          title={hasImage ? 'Remove image' : 'Upload image'}
        >
          {hasImage ? (
            <X className="h-3 w-3" />
          ) : (
            <Pencil className="h-3 w-3" />
          )}
        </Button>
      </div>
      <p
        className={cn(
          'text-[11px] text-muted-foreground mt-1.5',
          fullWidth ? 'w-full text-center' : 'text-center',
        )}
      >
        Click to {hasImage ? 'remove' : 'upload'} image
      </p>
    </div>
  );
}

export default function EditServiceForm({ serviceId }) {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState('details');
  const [coverPreview, setCoverPreview] = useState(null);
  const [isAltEdited, setIsAltEdited] = useState(false);
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [subcategoryOpen, setSubcategoryOpen] = useState(false);

  const { permissions } = usePermission();
  const canAddCategory = permissions.includes(
    'add-websitemanagement-servicecategories',
  );
  const canAddSubcategory = permissions.includes(
    'add-websitemanagement-servicesubcategories',
  );

  const { data: existingService, isLoading: isFetching } =
    useGetServiceById(serviceId);
  const updateMutation = useUpdateService();
  const isLoading = updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(ServiceSchema),
    defaultValues: {
      title: '',
      subtitle: '',
      serviceCategoryId: '',
      serviceSubcategoryId: '',
      coverImage: null,
      coverImageAlt: '',
      removeCoverImage: false,
      description1: '',
      description2: '',
      serviceSectionCount: 1,
      status: true,
      sections: [emptySection(1)],
      faqs: [],
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger, reset, formState } = form;
  const serviceCategoryId = watch('serviceCategoryId');
  const sections = watch('sections') || [];
  const faqs = watch('faqs') || [];
  const serviceTitle = watch('title');
  const sectionCount = Number(watch('serviceSectionCount')) || 0;

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useGetServiceCategoryOptions();
  const {
    data: subcategories = [],
    isLoading: isSubcategoriesLoading,
    refetch: refetchSubcategories,
  } = useGetServiceSubcategoryOptions(serviceCategoryId);

  const selectedCategoryName =
    categories.find((c) => String(c._id) === String(serviceCategoryId))?.name ||
    '';
  const selectedSubcategoryId = watch('serviceSubcategoryId');
  const selectedSubcategoryName =
    subcategories.find((s) => String(s._id) === String(selectedSubcategoryId))
      ?.name || '';

  useEffect(() => {
    const handleFocus = () => {
      refetchCategories();
      if (serviceCategoryId) refetchSubcategories();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [serviceCategoryId, refetchCategories, refetchSubcategories]);

  useEffect(() => {
    if (!existingService) return;
    setCoverPreview(
      existingService.coverImage
        ? resolveFileUrl(existingService.coverImage)
        : null,
    );
    setIsAltEdited(Boolean(existingService.coverImageAlt));

    const loadedSections = Array.isArray(existingService.sections)
      ? existingService.sections.map((sec, sIdx) => ({
          _id: sec._id,
          title: sec.title || '',
          subtitle: sec.subtitle || '',
          description: sec.description || '',
          image: sec.image || '',
          imageFile: null,
          previewUrl: sec.image ? resolveFileUrl(sec.image) : '',
          imageAlt: sec.imageAlt || '',
          removeImage: false,
          sequence: sec.sequence ?? sIdx + 1,
          status: sec.status !== false,
          contents: Array.isArray(sec.contents)
            ? sec.contents.map((item, cIdx) => ({
                _id: item._id,
                title: item.title || '',
                subtitle: item.subtitle || '',
                description: item.description || '',
                image: item.image || '',
                imageFile: null,
                previewUrl: item.image ? resolveFileUrl(item.image) : '',
                imageAlt: item.imageAlt || '',
                removeImage: false,
                sequence: item.sequence ?? cIdx + 1,
                status: item.status !== false,
              }))
            : [],
        }))
      : [];

    const savedCount =
      existingService.serviceSectionCount !== undefined &&
      existingService.serviceSectionCount !== null
        ? Number(existingService.serviceSectionCount)
        : loadedSections.length;
    const syncedSections = syncSectionsToCount(loadedSections, savedCount);

    reset({
      title: existingService.title || '',
      subtitle: existingService.subtitle || '',
      serviceCategoryId:
        existingService.serviceCategoryId?._id ||
        existingService.serviceCategoryId ||
        '',
      serviceSubcategoryId:
        existingService.serviceSubcategoryId?._id ||
        existingService.serviceSubcategoryId ||
        '',
      coverImage: null,
      coverImageAlt: existingService.coverImageAlt || '',
      removeCoverImage: false,
      description1: existingService.description1 || '',
      description2: existingService.description2 || '',
      serviceSectionCount: syncedSections.length,
      status: existingService.status !== false,
      sections: syncedSections,
      faqs: Array.isArray(existingService.faqs)
        ? existingService.faqs.map((f, idx) => ({
            _id: f._id,
            question: f.question || '',
            answer: f.answer || '',
            sequence: f.sequence ?? idx + 1,
            status: f.status !== false,
          }))
        : [],
    });
  }, [existingService, reset]);

  const handleSectionCountChange = (rawValue) => {
    const parsed =
      rawValue === ''
        ? 0
        : Math.max(0, Math.min(MAX_SECTIONS, parseInt(rawValue, 10) || 0));
    setValue('serviceSectionCount', parsed, {
      shouldValidate: true,
      shouldDirty: true,
    });
    const nextSections = syncSectionsToCount(sections, parsed);
    setValue('sections', nextSections, { shouldDirty: true });

    if (currentTab.startsWith('section-')) {
      const idx = parseInt(currentTab.replace('section-', ''), 10);
      if (idx >= parsed) {
        setCurrentTab(parsed > 0 ? `section-${parsed - 1}` : 'details');
      }
    }
  };

  const updateSection = (idx, patch) => {
    const current = sections[idx];
    if (!current) return;
    const hasChange = Object.keys(patch).some(
      (key) => current[key] !== patch[key],
    );
    if (!hasChange) return;
    const next = sections.map((sec, i) =>
      i === idx ? { ...sec, ...patch } : sec,
    );
    setValue('sections', next, { shouldValidate: true, shouldDirty: true });
  };

  const removeSection = (idx) => {
    const next = sections.filter((_, i) => i !== idx);
    setValue('sections', next, { shouldValidate: true, shouldDirty: true });
    setValue('serviceSectionCount', next.length, {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (next.length === 0) {
      setCurrentTab('details');
    } else if (idx >= next.length) {
      setCurrentTab(`section-${next.length - 1}`);
    } else {
      setCurrentTab(`section-${idx}`);
    }
  };

  const addContentItem = (secIdx) => {
    const next = sections.map((sec, i) =>
      i === secIdx
        ? {
            ...sec,
            contents: [
              ...(sec.contents || []),
              emptyContentItem((sec.contents?.length || 0) + 1),
            ],
          }
        : sec,
    );
    setValue('sections', next, { shouldDirty: true });
  };

  const updateContentItem = (secIdx, itemIdx, patch) => {
    const next = sections.map((sec, i) =>
      i === secIdx
        ? {
            ...sec,
            contents: sec.contents.map((item, j) =>
              j === itemIdx ? { ...item, ...patch } : item,
            ),
          }
        : sec,
    );
    setValue('sections', next, { shouldValidate: true, shouldDirty: true });
  };

  const removeContentItem = (secIdx, itemIdx) => {
    const next = sections.map((sec, i) =>
      i === secIdx
        ? {
            ...sec,
            contents: sec.contents.filter((_, j) => j !== itemIdx),
          }
        : sec,
    );
    setValue('sections', next, { shouldValidate: true, shouldDirty: true });
  };

  const addFaq = () => {
    setValue('faqs', [...faqs, emptyFaq(faqs.length + 1)], {
      shouldDirty: true,
    });
  };

  const updateFaq = (idx, patch) => {
    setValue(
      'faqs',
      faqs.map((faq, i) => (i === idx ? { ...faq, ...patch } : faq)),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const removeFaq = (idx) => {
    setValue(
      'faqs',
      faqs.filter((_, i) => i !== idx),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const handleNextFromDetails = async () => {
    const valid = await trigger([
      'title',
      'serviceCategoryId',
      'serviceSectionCount',
      'status',
    ]);
    if (!valid) return;
    setCurrentTab(sectionCount > 0 ? 'section-0' : 'faqs');
  };

  const handleNextFromSection = async (sIdx) => {
    const valid = await trigger([`sections.${sIdx}`]);
    if (!valid) return;
    if (sIdx + 1 < sections.length) {
      setCurrentTab(`section-${sIdx + 1}`);
    } else {
      setCurrentTab('faqs');
    }
  };

  const handleFormError = (errors) => {
    if (
      errors.title ||
      errors.serviceCategoryId ||
      errors.description1 ||
      errors.serviceSectionCount ||
      errors.status
    ) {
      setCurrentTab('details');
    } else if (Array.isArray(errors.sections)) {
      const firstErrIdx = errors.sections.findIndex(Boolean);
      if (firstErrIdx >= 0) setCurrentTab(`section-${firstErrIdx}`);
    } else if (errors.faqs) {
      setCurrentTab('faqs');
    }
    showErrorToast('Please fix the validation errors before submitting.');
  };

  const onSubmit = async (values) => {
    try {
      await updateMutation.mutateAsync({
        id: serviceId,
        values: {
          ...values,
          serviceSectionCount: sections.length,
          serviceSubcategoryId: values.serviceSubcategoryId || null,
          coverImageAlt: createImageAlt(values.coverImageAlt, values.title),
        },
      });
      router.push('/services');
    } catch {
      /* toast handled in mutation */
    }
  };

  if (isFetching) {
    return (
      <div className="flex items-center justify-center rounded-lg border bg-card py-16">
        <Spinner className="h-6 w-6 animate-spin" />
      </div>
    );
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, handleFormError)}
        className="space-y-6"
      >
        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <div className="overflow-x-auto">
            <TabsList variant="line" size="lg">
              <TabsTrigger value="details">Service Details</TabsTrigger>
              {(() => {
                const isDetailsValid =
                  (serviceTitle || '').trim().length >= 2 &&
                  Boolean(serviceCategoryId);
                const allSectionsValid = sections.every(
                  (s) => (s?.title || '').trim().length > 0,
                );
                return (
                  <>
                    {sections.map((_, sIdx) => {
                      const prevSectionsValid = sections
                        .slice(0, sIdx)
                        .every((s) => (s?.title || '').trim().length > 0);
                      const unlocked = isDetailsValid && prevSectionsValid;
                      return (
                        <TabsTrigger
                          key={`tab-sec-${sIdx}`}
                          value={`section-${sIdx}`}
                          disabled={!unlocked}
                          className="disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Section {sIdx + 1}
                        </TabsTrigger>
                      );
                    })}
                    <TabsTrigger
                      value="faqs"
                      disabled={!(isDetailsValid && allSectionsValid)}
                      className="disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      FAQs
                    </TabsTrigger>
                  </>
                );
              })()}
            </TabsList>
          </div>

          {/* ================= TAB 1: SERVICE DETAILS ================= */}
          <TabsContent value="details" className="pt-4 space-y-6">
            <div className="grid grid-cols-12 gap-6 rounded-lg border bg-card p-6 shadow-sm">
              {/* Cover Image */}
              <div className="col-span-12 md:col-span-3 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r pb-6 md:pb-0 md:pr-6">
                <FormField
                  control={control}
                  name="coverImage"
                  render={() => (
                    <FormItem className="flex flex-col items-center">
                      <FormControl>
                        <PencilImageUpload
                          label={
                            <span className="flex flex-col items-center gap-0.5 text-center">
                              <span>Cover Image</span>
                              <span className="text-[11px] font-normal text-muted-foreground">
                                Recommended image size: 1400 × 700 px
                              </span>
                              <span className="text-[11px] font-normal text-muted-foreground">
                                Aspect Ratio: 2:1
                              </span>
                            </span>
                          }
                          src={coverPreview}
                          alt={watch('coverImageAlt') || serviceTitle || 'Cover'}
                          disabled={isLoading}
                          onUpload={() =>
                            pickImageFile((file, url) => {
                              setCoverPreview(url);
                              setValue('coverImage', file, {
                                shouldValidate: true,
                              });
                              setValue('removeCoverImage', false);
                            })
                          }
                          onRemove={() => {
                            setCoverPreview(null);
                            setValue('coverImage', null, {
                              shouldValidate: true,
                            });
                            setValue('removeCoverImage', true);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Primary Fields */}
              <div className="col-span-12 md:col-span-9 grid grid-cols-12 gap-4">
                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Title <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter service title"
                            disabled={isLoading}
                            value={field.value}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            onChange={(e) => {
                              const next = e.target.value;
                              field.onChange(next);
                              if (!isAltEdited) {
                                setValue('coverImageAlt', createImageAlt(next));
                              }
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="subtitle"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Subtitle</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter subtitle"
                            disabled={isLoading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Searchable Service Category Combobox */}
                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="serviceCategoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Service Category <span className="text-red-500">*</span>
                        </FormLabel>
                        <Popover
                          open={categoryOpen}
                          onOpenChange={setCategoryOpen}
                        >
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                role="combobox"
                                disabled={isLoading || isCategoriesLoading}
                                className={cn(
                                  'w-full justify-between font-normal',
                                  !field.value && 'text-muted-foreground',
                                )}
                              >
                                {isCategoriesLoading
                                  ? 'Loading categories...'
                                  : selectedCategoryName ||
                                    'Select Service Category'}
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[300px] p-0"
                            align="start"
                            side="bottom"
                            sideOffset={4}
                          >
                            <Command>
                              <CommandInput
                                placeholder="Search Service Categories..."
                                className="h-9"
                              />
                              <CommandList>
                                <ScrollArea>
                                  <CommandEmpty className="py-6 text-center text-sm">
                                    No service category found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {canAddCategory && (
                                      <CommandItem
                                        onSelect={() => {
                                          window.open(
                                            '/service-category',
                                            '_blank',
                                            'noopener,noreferrer',
                                          );
                                          setCategoryOpen(false);
                                        }}
                                        className="text-primary cursor-pointer"
                                      >
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Add New
                                      </CommandItem>
                                    )}
                                    {categories.map((cat) => (
                                      <CommandItem
                                        value={cat.name}
                                        key={cat._id}
                                        onSelect={() => {
                                          setValue(
                                            'serviceCategoryId',
                                            String(cat._id),
                                            { shouldValidate: true },
                                          );
                                          setValue('serviceSubcategoryId', '');
                                          setCategoryOpen(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            'mr-2 h-4 w-4 text-primary',
                                            String(cat._id) ===
                                              String(field.value)
                                              ? 'opacity-100'
                                              : 'opacity-0',
                                          )}
                                        />
                                        {cat.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </ScrollArea>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Searchable Service Subcategory Combobox */}
                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="serviceSubcategoryId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Subcategory</FormLabel>
                        <Popover
                          open={subcategoryOpen}
                          onOpenChange={setSubcategoryOpen}
                        >
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                role="combobox"
                                disabled={
                                  isLoading ||
                                  !serviceCategoryId ||
                                  isSubcategoriesLoading
                                }
                                className={cn(
                                  'w-full justify-between font-normal',
                                  !field.value && 'text-muted-foreground',
                                )}
                              >
                                {isSubcategoriesLoading
                                  ? 'Loading subcategories...'
                                  : selectedSubcategoryName ||
                                    'Select Service Subcategory'}
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[300px] p-0"
                            align="start"
                            side="bottom"
                            sideOffset={4}
                          >
                            <Command>
                              <CommandInput
                                placeholder="Search Service Subcategories..."
                                className="h-9"
                              />
                              <CommandList>
                                <ScrollArea>
                                  <CommandEmpty className="py-6 text-center text-sm">
                                    No service subcategory found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {canAddSubcategory && (
                                      <CommandItem
                                        onSelect={() => {
                                          window.open(
                                            '/service-subcategory',
                                            '_blank',
                                            'noopener,noreferrer',
                                          );
                                          setSubcategoryOpen(false);
                                        }}
                                        className="text-primary cursor-pointer"
                                      >
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Add New
                                      </CommandItem>
                                    )}
                                    <CommandItem
                                      value="None"
                                      onSelect={() => {
                                        setValue('serviceSubcategoryId', '');
                                        setSubcategoryOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4 text-primary',
                                          !field.value
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                        )}
                                      />
                                      None
                                    </CommandItem>
                                    {subcategories.map((sub) => (
                                      <CommandItem
                                        value={sub.name}
                                        key={sub._id}
                                        onSelect={() => {
                                          setValue(
                                            'serviceSubcategoryId',
                                            String(sub._id),
                                            { shouldValidate: true },
                                          );
                                          setSubcategoryOpen(false);
                                        }}
                                      >
                                        <Check
                                          className={cn(
                                            'mr-2 h-4 w-4 text-primary',
                                            String(sub._id) ===
                                              String(field.value)
                                              ? 'opacity-100'
                                              : 'opacity-0',
                                          )}
                                        />
                                        {sub.name}
                                      </CommandItem>
                                    ))}
                                  </CommandGroup>
                                </ScrollArea>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-4">
                  <FormField
                    control={control}
                    name="coverImageAlt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cover Image Alt</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Auto-filled from title"
                            disabled={isLoading}
                            value={field.value || ''}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            onChange={(e) => {
                              setIsAltEdited(e.target.value.trim() !== '');
                              field.onChange(e.target.value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-6 sm:col-span-4">
                  <FormField
                    control={control}
                    name="serviceSectionCount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Service Section Count</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min={0}
                            max={MAX_SECTIONS}
                            step={1}
                            placeholder="e.g. 3"
                            disabled={isLoading}
                            value={field.value ?? 0}
                            onChange={(e) =>
                              handleSectionCountChange(e.target.value)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-6 sm:col-span-4">
                  <FormField
                    control={control}
                    name="status"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Status <span className="text-red-500">*</span>
                        </FormLabel>
                        <Select
                          disabled={isLoading}
                          value={field.value ? 'true' : 'false'}
                          onValueChange={(val) =>
                            field.onChange(val === 'true')
                          }
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select status" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="true">Active</SelectItem>
                            <SelectItem value="false">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Descriptions (Summernote like casestudy) */}
              <div className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <Controller
                  name="description1"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <div className="space-y-2">
                      <FormLabel>Description 1</FormLabel>
                      <SummernoteEditor
                        id="service-edit-description1"
                        placeholder="Enter Description 1"
                        value={value || ''}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                      {error && (
                        <p className="text-sm text-red-500">{error.message}</p>
                      )}
                    </div>
                  )}
                />

                <Controller
                  name="description2"
                  control={control}
                  render={({
                    field: { onChange, value, onBlur },
                    fieldState: { error },
                  }) => (
                    <div className="space-y-2">
                      <FormLabel>Description 2</FormLabel>
                      <SummernoteEditor
                        id="service-edit-description2"
                        placeholder="Enter Description 2"
                        value={value || ''}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                      {error && (
                        <p className="text-sm text-red-500">{error.message}</p>
                      )}
                    </div>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/services')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleNextFromDetails}
                disabled={isLoading}
              >
                Next
              </Button>
            </div>
          </TabsContent>

          {/* ================= DYNAMIC SECTION TABS ================= */}
          {sections.map((sec, sIdx) => {
            const secErrors = formState.errors?.sections?.[sIdx];
            return (
              <TabsContent
                key={sec._id || `content-sec-${sIdx}`}
                value={`section-${sIdx}`}
                className="pt-4 space-y-6"
              >
                <div className="rounded-lg border bg-card p-6 shadow-sm space-y-6">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="text-md font-medium">Section {sIdx + 1}</h3>
                      <p className="text-xs text-muted-foreground">
                        Update content and images for Section {sIdx + 1}.
                      </p>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="text-destructive hover:text-destructive border-destructive/30 hover:bg-destructive/5 shrink-0"
                      onClick={() => removeSection(sIdx)}
                      disabled={isLoading}
                      title={`Delete Section ${sIdx + 1}`}
                    >
                      <Trash className="mr-1.5 h-3.5 w-3.5" />
                      Delete Section
                    </Button>
                  </div>

                  {/* Section Content Fields */}
                  <div className="grid grid-cols-12 gap-5">
                    <div className="col-span-12 md:col-span-3 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r pb-5 md:pb-0 md:pr-5">
                      <PencilImageUpload
                        label="Section Image"
                        src={sec.removeImage ? '' : sec.previewUrl}
                        alt={sec.imageAlt || sec.title || `Section ${sIdx + 1}`}
                        disabled={isLoading}
                        sizeClass="h-28 w-28"
                        onUpload={() =>
                          pickImageFile((file, url) =>
                            updateSection(sIdx, {
                              imageFile: file,
                              previewUrl: url,
                              removeImage: false,
                            }),
                          )
                        }
                        onRemove={() =>
                          updateSection(sIdx, {
                            imageFile: null,
                            previewUrl: '',
                            removeImage: true,
                          })
                        }
                      />
                    </div>

                    <div className="col-span-12 md:col-span-9 grid grid-cols-12 gap-4">
                      <div className="col-span-12 sm:col-span-6">
                        <FormLabel>
                          Section Title <span className="text-red-500">*</span>
                        </FormLabel>
                        <Input
                          className="mt-1.5"
                          value={sec.title}
                          onChange={(e) => {
                            const nextTitle = e.target.value;
                            const shouldSyncAlt =
                              !sec.imageAlt ||
                              sec.imageAlt === createImageAlt(sec.title);
                            updateSection(sIdx, {
                              title: nextTitle,
                              ...(shouldSyncAlt
                                ? { imageAlt: createImageAlt(nextTitle) }
                                : {}),
                            });
                          }}
                          placeholder="Enter section title"
                          disabled={isLoading}
                        />
                        {secErrors?.title && (
                          <p className="text-xs text-red-500 mt-1">
                            {secErrors.title.message}
                          </p>
                        )}
                      </div>

                      <div className="col-span-12 sm:col-span-6">
                        <FormLabel>Subtitle</FormLabel>
                        <Input
                          className="mt-1.5"
                          value={sec.subtitle}
                          onChange={(e) =>
                            updateSection(sIdx, { subtitle: e.target.value })
                          }
                          placeholder="Enter subtitle"
                          disabled={isLoading}
                        />
                        {secErrors?.subtitle && (
                          <p className="text-xs text-red-500 mt-1">
                            {secErrors.subtitle.message}
                          </p>
                        )}
                      </div>

                      <div className="col-span-12 sm:col-span-6">
                        <FormLabel>Image Alt</FormLabel>
                        <Input
                          className="mt-1.5"
                          value={sec.imageAlt}
                          onChange={(e) =>
                            updateSection(sIdx, { imageAlt: e.target.value })
                          }
                          placeholder="Auto-filled from title"
                          disabled={isLoading}
                        />
                        {secErrors?.imageAlt && (
                          <p className="text-xs text-red-500 mt-1">
                            {secErrors.imageAlt.message}
                          </p>
                        )}
                      </div>

                      <div className="col-span-6 sm:col-span-3">
                        <FormLabel>
                          Sequence <span className="text-red-500">*</span>
                        </FormLabel>
                        <Input
                          type="number"
                          min={0}
                          className="mt-1.5"
                          value={sec.sequence}
                          onChange={(e) =>
                            updateSection(sIdx, { sequence: e.target.value })
                          }
                          disabled={isLoading}
                        />
                        {secErrors?.sequence && (
                          <p className="text-xs text-red-500 mt-1">
                            {secErrors.sequence.message}
                          </p>
                        )}
                      </div>

                      <div className="col-span-6 sm:col-span-3">
                        <FormLabel>Status</FormLabel>
                        <Select
                          value={sec.status ? 'true' : 'false'}
                          onValueChange={(val) =>
                            updateSection(sIdx, { status: val === 'true' })
                          }
                          disabled={isLoading}
                        >
                          <SelectTrigger className="mt-1.5">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="true">Active</SelectItem>
                            <SelectItem value="false">Inactive</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>

                    {/* Section Description (Summernote) */}
                    <div className="col-span-12 space-y-2 pt-2">
                      <FormLabel>Description</FormLabel>
                      <SummernoteEditor
                        id={`service-edit-section-desc-${sIdx}`}
                        placeholder="Enter section description"
                        value={sec.description || ''}
                        onChange={(val) =>
                          updateSection(sIdx, { description: val })
                        }
                      />
                    </div>
                  </div>

                  {/* HR Divider between Content & Section Images */}
                  <hr className="border-border" />

                  {/* Multiple Section Images & Items */}
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold">
                          Section Images &amp; Items
                        </h4>
                        <p className="text-xs text-muted-foreground">
                          Manage multiple images and content items for Section{' '}
                          {sIdx + 1}.
                        </p>
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => addContentItem(sIdx)}
                        disabled={isLoading}
                      >
                        <Plus className="mr-1.5 h-3.5 w-3.5" /> Add New
                      </Button>
                    </div>

                    {(sec.contents || []).length === 0 ? (
                      <div
                        onClick={() => addContentItem(sIdx)}
                        className="border border-dashed rounded-lg p-6 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30"
                      >
                        <ImageIcon className="h-7 w-7 mx-auto mb-1.5 text-muted-foreground/60" />
                        No items added yet. Click &quot;Add New&quot; to add
                        multiple images/items.
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {sec.contents.map((item, cIdx) => {
                          const itemErrors = secErrors?.contents?.[cIdx];
                          return (
                            <div
                              key={item._id || cIdx}
                              className="relative rounded-lg border bg-gray-50/40 p-4 space-y-3"
                            >
                              <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white text-red-500 hover:bg-red-50 border shadow-sm z-10"
                                onClick={() => removeContentItem(sIdx, cIdx)}
                                disabled={isLoading}
                              >
                                <Trash className="h-3.5 w-3.5" />
                              </Button>

                              <PencilImageUpload
                                label="Image"
                                src={item.removeImage ? '' : item.previewUrl}
                                alt={item.imageAlt || item.title || 'Item'}
                                disabled={isLoading}
                                sizeClass="h-36"
                                fullWidth
                                onUpload={() =>
                                  pickImageFile((file, url) =>
                                    updateContentItem(sIdx, cIdx, {
                                      imageFile: file,
                                      previewUrl: url,
                                      removeImage: false,
                                    }),
                                  )
                                }
                                onRemove={() =>
                                  updateContentItem(sIdx, cIdx, {
                                    imageFile: null,
                                    previewUrl: '',
                                    removeImage: true,
                                  })
                                }
                              />

                              <div>
                                <FormLabel className="text-xs">
                                  Title <span className="text-red-500">*</span>
                                </FormLabel>
                                <Input
                                  className="mt-1 h-9 bg-white text-sm"
                                  value={item.title}
                                  onChange={(e) => {
                                    const nextTitle = e.target.value;
                                    const shouldSyncAlt =
                                      !item.imageAlt ||
                                      item.imageAlt ===
                                        createImageAlt(item.title);
                                    updateContentItem(sIdx, cIdx, {
                                      title: nextTitle,
                                      ...(shouldSyncAlt
                                        ? {
                                            imageAlt: createImageAlt(nextTitle),
                                          }
                                        : {}),
                                    });
                                  }}
                                  placeholder="Item title"
                                />
                                {itemErrors?.title && (
                                  <p className="text-xs text-red-500 mt-0.5">
                                    {itemErrors.title.message}
                                  </p>
                                )}
                              </div>

                              <div>
                                <FormLabel className="text-xs">
                                  Subtitle
                                </FormLabel>
                                <Input
                                  className="mt-1 h-9 bg-white text-sm"
                                  value={item.subtitle}
                                  onChange={(e) =>
                                    updateContentItem(sIdx, cIdx, {
                                      subtitle: e.target.value,
                                    })
                                  }
                                  placeholder="Subtitle"
                                />
                                {itemErrors?.subtitle && (
                                  <p className="text-xs text-red-500 mt-0.5">
                                    {itemErrors.subtitle.message}
                                  </p>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <FormLabel className="text-xs">
                                    Sequence <span className="text-red-500">*</span>
                                  </FormLabel>
                                  <Input
                                    type="number"
                                    min={0}
                                    className="mt-1 h-9 bg-white text-sm"
                                    value={item.sequence}
                                    onChange={(e) =>
                                      updateContentItem(sIdx, cIdx, {
                                        sequence: e.target.value,
                                      })
                                    }
                                  />
                                </div>
                                <div>
                                  <FormLabel className="text-xs">
                                    Status
                                  </FormLabel>
                                  <Select
                                    value={item.status ? 'true' : 'false'}
                                    onValueChange={(val) =>
                                      updateContentItem(sIdx, cIdx, {
                                        status: val === 'true',
                                      })
                                    }
                                  >
                                    <SelectTrigger className="mt-1 h-9 bg-white text-sm">
                                      <SelectValue />
                                    </SelectTrigger>
                                    <SelectContent>
                                      <SelectItem value="true">
                                        Active
                                      </SelectItem>
                                      <SelectItem value="false">
                                        Inactive
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </div>
                              </div>

                              <div>
                                <FormLabel className="text-xs">
                                  Image Alt
                                </FormLabel>
                                <Input
                                  className="mt-1 h-9 bg-white text-sm"
                                  value={item.imageAlt}
                                  onChange={(e) =>
                                    updateContentItem(sIdx, cIdx, {
                                      imageAlt: e.target.value,
                                    })
                                  }
                                  placeholder="Auto-filled from title"
                                />
                                {itemErrors?.imageAlt && (
                                  <p className="text-xs text-red-500 mt-0.5">
                                    {itemErrors.imageAlt.message}
                                  </p>
                                )}
                              </div>

                              <div>
                                <FormLabel className="text-xs">
                                  Description
                                </FormLabel>
                                <Textarea
                                  rows={2}
                                  className="mt-1 bg-white text-sm"
                                  value={item.description}
                                  onChange={(e) =>
                                    updateContentItem(sIdx, cIdx, {
                                      description: e.target.value,
                                    })
                                  }
                                  placeholder="Description"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>

                <div className="flex justify-end gap-3 border-t pt-4">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() =>
                      setCurrentTab(
                        sIdx === 0 ? 'details' : `section-${sIdx - 1}`,
                      )
                    }
                    disabled={isLoading}
                  >
                    Previous
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => router.push('/services')}
                    disabled={isLoading}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="button"
                    variant="primary"
                    onClick={() => handleNextFromSection(sIdx)}
                    disabled={isLoading}
                  >
                    Next
                  </Button>
                </div>
              </TabsContent>
            );
          })}

          {/* ================= LAST TAB: FAQs ================= */}
          <TabsContent value="faqs" className="pt-4 space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-medium">Service FAQs</h3>
                  <p className="text-xs text-muted-foreground">
                    Saved in the FAQ module with type &ldquo;service&rdquo; and
                    linked to this service ID.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={addFaq}
                  disabled={isLoading}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add New FAQ
                </Button>
              </div>

              {faqs.length === 0 ? (
                <div
                  onClick={addFaq}
                  className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30"
                >
                  No FAQs added yet. Click &quot;Add New FAQ&quot; to add
                  service FAQs.
                </div>
              ) : (
                <div className="space-y-4">
                  {faqs.map((faq, idx) => {
                    const faqErrors = formState.errors?.faqs?.[idx];
                    return (
                      <div
                        key={faq._id || idx}
                        className="relative rounded-lg border bg-gray-50/40 p-4 space-y-3"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-semibold text-muted-foreground">
                            FAQ #{idx + 1}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="h-7 px-2 text-red-500 hover:bg-red-50"
                            onClick={() => removeFaq(idx)}
                            disabled={isLoading}
                          >
                            <Trash className="mr-1 h-3.5 w-3.5" /> Remove
                          </Button>
                        </div>

                        <div className="grid grid-cols-12 gap-3">
                          <div className="col-span-12 md:col-span-6">
                            <FormLabel className="text-xs">
                              Question <span className="text-red-500">*</span>
                            </FormLabel>
                            <Input
                              className="mt-1 bg-white"
                              value={faq.question}
                              onChange={(e) =>
                                updateFaq(idx, { question: e.target.value })
                              }
                              placeholder="Enter FAQ question"
                            />
                            {faqErrors?.question && (
                              <p className="text-xs text-red-500 mt-0.5">
                                {faqErrors.question.message}
                              </p>
                            )}
                          </div>
                          <div className="col-span-6 md:col-span-3">
                            <FormLabel className="text-xs">
                              Sequence <span className="text-red-500">*</span>
                            </FormLabel>
                            <Input
                              type="number"
                              min={1}
                              step={1}
                              className="mt-1 bg-white"
                              value={faq.sequence}
                              onKeyDown={(e) => {
                                if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) {
                                  e.preventDefault();
                                }
                              }}
                              onChange={(e) =>
                                updateFaq(idx, {
                                  sequence: e.target.value.replace(/\D/g, ''),
                                })
                              }
                            />
                            {faqErrors?.sequence && (
                              <p className="text-xs text-red-500 mt-0.5">
                                {faqErrors.sequence.message}
                              </p>
                            )}
                          </div>
                          <div className="col-span-6 md:col-span-3">
                            <FormLabel className="text-xs">Status</FormLabel>
                            <Select
                              value={faq.status ? 'true' : 'false'}
                              onValueChange={(val) =>
                                updateFaq(idx, { status: val === 'true' })
                              }
                            >
                              <SelectTrigger className="mt-1 bg-white">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="true">Active</SelectItem>
                                <SelectItem value="false">Inactive</SelectItem>
                              </SelectContent>
                            </Select>
                          </div>
                          <div className="col-span-12">
                            <FormLabel className="text-xs">
                              Answer <span className="text-red-500">*</span>
                            </FormLabel>
                            <Textarea
                              rows={3}
                              className="mt-1 bg-white"
                              value={faq.answer}
                              onChange={(e) =>
                                updateFaq(idx, { answer: e.target.value })
                              }
                              placeholder="Enter FAQ answer"
                            />
                            {faqErrors?.answer && (
                              <p className="text-xs text-red-500 mt-0.5">
                                {faqErrors.answer.message}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() =>
                  setCurrentTab(
                    sections.length > 0
                      ? `section-${sections.length - 1}`
                      : 'details',
                  )
                }
                disabled={isLoading}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/services')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={isLoading}>
                {isLoading && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
                {isLoading ? 'Updating...' : 'Update'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}
