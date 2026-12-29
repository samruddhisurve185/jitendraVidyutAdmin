'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useGetCaseStudyCategoryOptions,
  useGetCaseStudyServiceOptions,
  useUpdateCaseStudy,
} from '@/data/casestudy-api';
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
  Video,
  X,
} from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  DialogContent,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { CaseStudySchema } from '../schema/caseStudySchema';
import MultiSelectCombobox from '../../blogs/components/multi-select-combobox';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const MAX_TAGS = 10;
const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_VIDEO_EXTENSIONS = '.mp4,.webm,.mov';

const isAcceptedImage = (file) => {
  if (!file) return false;
  if (ACCEPTED_IMAGE_MIME_TYPES.includes(file.type)) return true;
  return /\.(jpg|jpeg|png|webp)$/i.test(file.name);
};

const isAcceptedVideo = (file) => {
  if (!file) return false;
  if (/^video\//i.test(file.type)) return true;
  return /\.(mp4|webm|mov)$/i.test(file.name);
};

const formatDateInputValue = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

// "a, b,c" -> ['a', 'b', 'c']
const parseTags = (value) =>
  (value || '')
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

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

const showInfoToast = (message) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="info" close={false}>
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION, duration: 2000 },
  );
};

const emptyFaq = (seq = 1) => ({
  question: '',
  answer: '',
  sequence: seq,
  status: true,
});

const EMPTY_VALUES = {
  caseStudyCategory: '',
  services: [],
  name: '',
  subtitle: '',
  image: null,
  removeImage: false,
  imageAlt: '',
  tags: '',
  description1: '',
  description2: '',
  date: '',
  status: 'active',
  caseStudyMedia: [],
  faqs: [],
};

const CaseStudyEditForm = ({ caseStudy }) => {
  const router = useRouter();

  const [currentTab, setCurrentTab] = useState('general');
  const [imagePreview, setImagePreview] = useState(null);
  const [mediaPreviews, setMediaPreviews] = useState({});
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const [previewModalUrl, setPreviewModalUrl] = useState(null);
  const [tagInput, setTagInput] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);

  const updateMutation = useUpdateCaseStudy();
  const isLoading = updateMutation.isPending;
  const {
    data: categoryOptions = [],
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useGetCaseStudyCategoryOptions();
  const {
    data: serviceOptions = [],
    isLoading: isServicesLoading,
    refetch: refetchServices,
  } = useGetCaseStudyServiceOptions();

  const { permissions } = usePermission();
  const canUpdate = permissions.includes(
    'update-websitemanagement-casestudies',
  );
  const canAddCategory = permissions.includes(
    'add-websitemanagement-casestudiescategories',
  );
  const canAddService = permissions.includes('add-websitemanagement-services');

  useEffect(() => {
    const handleFocus = () => {
      refetchCategories();
      refetchServices();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetchCategories, refetchServices]);

  const form = useForm({
    resolver: zodResolver(CaseStudySchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger, reset, getValues } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'caseStudyMedia',
  });

  const mediaRows = watch('caseStudyMedia') || [];
  const faqs = watch('faqs') || [];
  const removeImageFlag = watch('removeImage');
  const tagsList = parseTags(watch('tags'));
  const visibleMediaIndexes = fields
    .map((_, index) => index)
    .filter((index) => !mediaRows[index]?.removed);

  // Existing rows use their DB id; new rows use the stable field id
  const getPreviewKey = (index) => {
    const row = mediaRows[index] || getValues(`caseStudyMedia.${index}`);
    return row?.isExisting && row?.id
      ? row.id
      : fields[index]?.id || `new-${index}`;
  };

  /* ---------------- Load existing data ---------------- */

  useEffect(() => {
    if (!caseStudy) return;

    const defaultAlt = createImageAlt(caseStudy.name || '');
    const existingAlt = caseStudy.imageAlt || '';
    const existingMedia = Array.isArray(caseStudy.caseStudyMedia)
      ? caseStudy.caseStudyMedia
      : [];
    const initialPreviews = {};

    const mappedMedia = existingMedia.map((item, idx) => {
      const itemId = item._id ? String(item._id) : null;
      if (item.filePath && itemId) {
        initialPreviews[itemId] = resolveFileUrl(item.filePath);
      }
      const mediaAlt = item.imageAlt || '';
      return {
        isExisting: true,
        id: itemId,
        mediaType: item.mediaType || 'image',
        filePath: item.filePath || '',
        file: null,
        imageAlt: mediaAlt || defaultAlt,
        altEdited: Boolean(mediaAlt.trim() && mediaAlt.trim() !== defaultAlt),
        sequence: Number(item.sequence ?? idx + 1),
        removed: false,
      };
    });

    setImagePreview(resolveFileUrl(caseStudy.image) || null);
    setMediaPreviews(initialPreviews);
    setIsImageAltEdited(
      Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
    );
    setTagInput('');

    reset({
      caseStudyCategory: caseStudy.caseStudyCategory
        ? String(
            typeof caseStudy.caseStudyCategory === 'object'
              ? caseStudy.caseStudyCategory._id
              : caseStudy.caseStudyCategory,
          )
        : '',
      services: Array.isArray(caseStudy.services)
        ? caseStudy.services.map((s) =>
            String(s && typeof s === 'object' ? s._id : s),
          )
        : [],
      name: caseStudy.name || '',
      subtitle: caseStudy.subtitle || '',
      image: null,
      removeImage: false,
      imageAlt: existingAlt || defaultAlt,
      // Stored as a comma-separated string; chips are derived from it
      tags: parseTags(caseStudy.tags).join(','),
      description1: caseStudy.description1 || '',
      description2: caseStudy.description2 || '',
      date: formatDateInputValue(caseStudy.date),
      status:
        caseStudy.status === true || caseStudy.status === 'active'
          ? 'active'
          : 'inactive',
      caseStudyMedia: mappedMedia,
      faqs: Array.isArray(caseStudy.faqs)
        ? caseStudy.faqs.map((faq, idx) => ({
            _id: faq._id ? String(faq._id) : undefined,
            question: faq.question || '',
            answer: faq.answer || '',
            sequence: faq.sequence ?? idx + 1,
            status: faq.status !== false,
          }))
        : [],
    });
  }, [caseStudy, reset]);

  /* ---------------- Tags ---------------- */

  const saveTags = (list) =>
    setValue('tags', list.join(','), {
      shouldValidate: true,
      shouldDirty: true,
    });

  const handleAddTag = () => {
    const incoming = parseTags(tagInput);
    if (incoming.length === 0) return;

    const next = [...parseTags(getValues('tags'))];
    const startCount = next.length;
    let duplicate = null;
    let limitHit = false;

    for (const tag of incoming) {
      if (next.some((t) => t.toLowerCase() === tag.toLowerCase())) {
        duplicate = tag;
        continue;
      }
      if (next.length >= MAX_TAGS) {
        limitHit = true;
        break;
      }
      next.push(tag);
    }

    if (next.length !== startCount) saveTags(next);
    setTagInput('');

    if (limitHit) {
      showInfoToast(`Maximum of ${MAX_TAGS} tags allowed.`);
    } else if (duplicate) {
      showInfoToast(`Tag "${duplicate}" already exists.`);
    }
  };

  const handleRemoveTag = (index) => {
    saveTags(parseTags(getValues('tags')).filter((_, i) => i !== index));
  };

  /* ---------------- Main image ---------------- */

  const handleMainImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPTED_IMAGE_EXTENSIONS;
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      if (!isAcceptedImage(file)) {
        showErrorToast(
          'Please select a valid .jpg, .jpeg, .png, or .webp image',
        );
        return;
      }
      if (file.size > FILE_SIZES.IMAGE) {
        showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
      setValue('image', file, { shouldValidate: true });
      setValue('removeImage', false, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemoveMainImage = () => {
    setImagePreview(null);
    setValue('image', null, { shouldValidate: true });
    setValue('removeImage', Boolean(caseStudy?.image), {
      shouldValidate: true,
    });
  };

  const handleNameChange = (nextName, onFieldChange) => {
    onFieldChange(nextName);
    const autoAlt = createImageAlt(nextName);

    if (!isImageAltEdited) {
      setValue('imageAlt', autoAlt, { shouldValidate: true });
    }

    const currentMedia = getValues('caseStudyMedia') || [];
    currentMedia.forEach((row, index) => {
      if (!row?.removed && !row?.altEdited) {
        setValue(`caseStudyMedia.${index}.imageAlt`, autoAlt, {
          shouldValidate: true,
        });
      }
    });
  };

  /* ---------------- Media ---------------- */

  const handleAddMedia = () => {
    const activeSequences = mediaRows
      .filter((row) => !row?.removed)
      .map((row) => Number(row?.sequence) || 0);
    const nextSequence =
      activeSequences.length > 0 ? Math.max(...activeSequences) + 1 : 1;
    const defaultAlt = createImageAlt(getValues('name'));

    append({
      isExisting: false,
      id: null,
      mediaType: 'image',
      filePath: '',
      file: null,
      imageAlt: defaultAlt,
      altEdited: false,
      sequence: nextSequence,
      removed: false,
    });
    setTimeout(() => trigger('caseStudyMedia'), 0);
  };

  const handleMediaFileUpload = (index) => {
    const row = getValues(`caseStudyMedia.${index}`);
    const isVideo = row?.mediaType === 'video';

    const input = document.createElement('input');
    input.type = 'file';
    input.accept = isVideo
      ? ACCEPTED_VIDEO_EXTENSIONS
      : ACCEPTED_IMAGE_EXTENSIONS;
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (isVideo) {
        if (!isAcceptedVideo(file)) {
          showErrorToast('Please select a valid video (.mp4, .webm, .mov)');
          return;
        }
        if (file.size > FILE_SIZES.VIDEO) {
          showErrorToast(`Video ${FILE_MESSAGES.VIDEO}`);
          return;
        }
      } else {
        if (!isAcceptedImage(file)) {
          showErrorToast(
            'Please select a valid image (.jpg, .jpeg, .png, .webp)',
          );
          return;
        }
        if (file.size > FILE_SIZES.IMAGE) {
          showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
          return;
        }
      }

      const previewKey = getPreviewKey(index);
      const objectUrl = URL.createObjectURL(file);
      setMediaPreviews((prev) => ({ ...prev, [previewKey]: objectUrl }));
      setValue(`caseStudyMedia.${index}.file`, file, { shouldValidate: true });
      trigger('caseStudyMedia');
    };
    input.click();
  };

  // X on the badge: clear a newly picked file (only for new rows, like cover image)
  const handleClearMediaFile = (index) => {
    const previewKey = getPreviewKey(index);
    setMediaPreviews((prev) => {
      const next = { ...prev };
      delete next[previewKey];
      return next;
    });
    setValue(`caseStudyMedia.${index}.file`, null, { shouldValidate: true });
    trigger('caseStudyMedia');
  };

  const handleRemoveMediaRow = (index) => {
    const row = mediaRows[index];
    const previewKey = getPreviewKey(index);

    setMediaPreviews((prev) => {
      const next = { ...prev };
      delete next[previewKey];
      return next;
    });

    if (row?.isExisting) {
      // Soft-remove so the backend can delete it on save
      setValue(`caseStudyMedia.${index}.removed`, true, {
        shouldValidate: true,
      });
    } else {
      remove(index);
    }
    setTimeout(() => trigger('caseStudyMedia'), 0);
  };

  const getMediaPreviewSrc = (index) => {
    const row = mediaRows[index];
    if (!row) return null;
    const key = getPreviewKey(index);
    if (mediaPreviews[key]) return mediaPreviews[key];
    return row.filePath ? resolveFileUrl(row.filePath) : null;
  };

  /* ---------------- Tabs / submit ---------------- */

  const handleNextTab = async () => {
    const valid = await trigger(['name', 'imageAlt', 'description1', 'status']);
    if (valid) {
      setCurrentTab('media');
    } else {
      // showErrorToast(
      //   'Please fill out all required fields in General Details before proceeding.',
      // );
    }
  };

  /* ---------------- FAQs ---------------- */
  const addFaq = () => {
    setValue('faqs', [...faqs, emptyFaq(faqs.length + 1)], {
      shouldDirty: true,
    });
  };

  const updateFaq = (idx, patch) => {
    setValue(
      'faqs',
      faqs.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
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

  const handleFormError = (formErrors) => {
    if (
      formErrors.name ||
      formErrors.description1 ||
      formErrors.imageAlt ||
      formErrors.status ||
      formErrors.tags
    ) {
      setCurrentTab('general');
    } else if (formErrors.caseStudyMedia) {
      setCurrentTab('media');
    } else if (formErrors.faqs) {
      setCurrentTab('faqs');
    }
    showErrorToast('Please fix the validation errors before submitting.');
  };

  const onSubmit = async (values) => {
    try {
      // Include any tag still typed in the input but not yet added
      const pending = parseTags(tagInput);
      const merged = [...parseTags(values.tags)];
      pending.forEach((tag) => {
        if (
          merged.length < MAX_TAGS &&
          !merged.some((t) => t.toLowerCase() === tag.toLowerCase())
        ) {
          merged.push(tag);
        }
      });

      await updateMutation.mutateAsync({
        id: caseStudy._id,
        ...values,
        tags: merged.join(','),
      });
      router.push('/casestudies');
    } catch (error) {
      console.error('Case study update failed:', error);
    }
  };

  const hasMainImage = Boolean(imagePreview) && !removeImageFlag;

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, handleFormError)}
        className="space-y-6"
      >
        <Tabs value={currentTab} onValueChange={setCurrentTab}>
          <TabsList variant="line" size="lg">
            <TabsTrigger value="general">General Details</TabsTrigger>
            <TabsTrigger
              value="media"
              disabled={
                (watch('name') || '').trim().length < 2 ||
                (watch('description1') || '')
                  .replace(/<[^>]*>/g, '')
                  .replace(/&nbsp;/gi, ' ')
                  .trim().length === 0 ||
                !watch('status')
              }
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Media
            </TabsTrigger>
            <TabsTrigger
              value="faqs"
              disabled={
                (watch('name') || '').trim().length < 2 ||
                (watch('description1') || '')
                  .replace(/<[^>]*>/g, '')
                  .replace(/&nbsp;/gi, ' ')
                  .trim().length === 0 ||
                !watch('status')
              }
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              FAQs
            </TabsTrigger>
          </TabsList>

          {/* GENERAL DETAILS TAB */}
          <TabsContent value="general" className="pt-4 space-y-6">
            <div className="grid grid-cols-12 gap-6 rounded-lg border bg-card p-6 shadow-sm">
              {/* Main Image */}
              <div className="col-span-12 md:col-span-3 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r pb-6 md:pb-0 md:pr-6">
                <FormField
                  control={control}
                  name="image"
                  render={() => (
                    <FormItem className="flex flex-col items-center">
                      <FormLabel>Image</FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Avatar
                            className={cn(
                              'h-28 w-28 rounded-lg',
                              !hasMainImage && !isLoading && 'cursor-pointer',
                            )}
                            onClick={
                              hasMainImage || isLoading
                                ? undefined
                                : handleMainImageUpload
                            }
                          >
                            <AvatarImage
                              style={{ objectFit: 'cover' }}
                              src={imagePreview || undefined}
                              alt={
                                watch('imageAlt') ||
                                watch('name') ||
                                'Case Study'
                              }
                              className="rounded-lg"
                            />
                            <AvatarFallback className="bg-gray-100 rounded-lg">
                              <ImageIcon className="h-10 w-10 text-gray-400" />
                            </AvatarFallback>
                          </Avatar>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                            onClick={
                              hasMainImage
                                ? handleRemoveMainImage
                                : handleMainImageUpload
                            }
                            disabled={isLoading}
                          >
                            {hasMainImage ? (
                              <X className="h-3 w-3" />
                            ) : (
                              <Pencil className="h-3 w-3" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <p className="text-xs text-muted-foreground text-center">
                        Click to {hasMainImage ? 'remove' : 'upload'} image
                      </p>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="w-full space-y-3 pt-4">
                  <FormField
                    control={control}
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
                  <FormField
                    control={control}
                    name="date"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Date</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            min={new Date(
                              Date.now() -
                                new Date().getTimezoneOffset() * 60000,
                            )
                              .toISOString()
                              .split('T')[0]}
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

              {/* Primary Fields */}
              <div className="col-span-12 md:col-span-9 grid grid-cols-12 gap-4">
                <div className="col-span-12 sm:col-span-7">
                  <FormField
                    control={control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Name <span className="text-red-500">*</span>
                        </FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter case study name"
                            value={field.value}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            disabled={isLoading}
                            onChange={(e) =>
                              handleNameChange(e.target.value, field.onChange)
                            }
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-5">
                  <FormField
                    control={control}
                    name="caseStudyCategory"
                    render={({ field }) => {
                      const selectedCategoryName = categoryOptions.find(
                        (cat) => String(cat._id) === String(field.value),
                      )?.name;
                      return (
                        <FormItem>
                          <FormLabel>Case Study Category</FormLabel>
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
                                    'w-full justify-between font-normal overflow-hidden',
                                    !field.value && 'text-muted-foreground',
                                  )}
                                >
                                  <span className="truncate flex-1 text-left">
                                    {isCategoriesLoading
                                      ? 'Loading categories...'
                                      : selectedCategoryName ||
                                        'Select Case Study Category'}
                                  </span>
                                  <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                                </Button>
                              </FormControl>
                            </PopoverTrigger>
                            <PopoverContent
                              className="w-[300px] p-0"
                              align="start"
                            >
                              <Command>
                                <CommandInput
                                  placeholder="Search Case Study Categories..."
                                  className="h-9"
                                />
                                <CommandList>
                                  <ScrollArea>
                                    <CommandEmpty className="py-6 text-center text-sm">
                                      No case study category found.
                                    </CommandEmpty>
                                    <CommandGroup>
                                      {canAddCategory && (
                                        <CommandItem
                                          onSelect={() => {
                                            window.open(
                                              '/case-study-category',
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
                                      {categoryOptions.map((cat) => (
                                        <CommandItem
                                          value={cat.name}
                                          key={cat._id}
                                          onSelect={() => {
                                            setValue(
                                              'caseStudyCategory',
                                              String(cat._id),
                                              { shouldValidate: true },
                                            );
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
                      );
                    }}
                  />
                </div>

                <div className="col-span-12 sm:col-span-7">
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
                            value={field.value || ''}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-5">
                  <FormField
                    control={control}
                    name="imageAlt"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Image Alt</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Auto-filled from name (editable)"
                            value={field.value || ''}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
                            disabled={isLoading}
                            onChange={(e) => {
                              setIsImageAltEdited(e.target.value.trim() !== '');
                              field.onChange(e.target.value);
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Services (multi-select, same pattern as blog module) */}
                <div className="col-span-12">
                  <FormField
                    control={control}
                    name="services"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Services</FormLabel>
                        <MultiSelectCombobox
                          options={serviceOptions}
                          value={field.value}
                          onChange={field.onChange}
                          getLabel={(item) => item?.title || ''}
                          placeholder="Select Services"
                          searchPlaceholder="Search Services..."
                          emptyText="No service found."
                          loading={isServicesLoading}
                          loadingText="Loading services..."
                          disabled={isLoading}
                          canAddNew={canAddService}
                          onAddNew={() =>
                            window.open(
                              '/services/add',
                              '_blank',
                              'noopener,noreferrer',
                            )
                          }
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Tags (chip input, same pattern as blog keywords) */}
                <div className="col-span-12">
                  <FormField
                    control={control}
                    name="tags"
                    render={() => (
                      <FormItem>
                        <FormLabel>Tags</FormLabel>
                        <div className="flex items-start gap-2">
                          <div className="flex flex-1 flex-wrap items-center gap-2 p-2 border border-input rounded-md bg-background ring-offset-background focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 min-h-[42px]">
                            {tagsList.map((tag, index) => (
                              <div
                                key={`${tag}-${index}`}
                                className="inline-flex items-center gap-1 px-3 py-1 bg-primary/10 text-primary rounded-full text-sm"
                              >
                                <span>{tag}</span>
                                <button
                                  type="button"
                                  className="h-4 w-4 p-0 hover:text-red-600 focus:outline-none ml-1 disabled:opacity-50"
                                  onClick={() => handleRemoveTag(index)}
                                  disabled={isLoading}
                                  aria-label={`Remove tag ${tag}`}
                                >
                                  <X className="h-3 w-3" />
                                </button>
                              </div>
                            ))}
                            <input
                              type="text"
                              value={tagInput}
                              onChange={(e) => setTagInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ',') {
                                  e.preventDefault();
                                  handleAddTag();
                                } else if (
                                  e.key === 'Backspace' &&
                                  tagInput === '' &&
                                  tagsList.length > 0
                                ) {
                                  handleRemoveTag(tagsList.length - 1);
                                }
                              }}
                              placeholder={
                                tagsList.length === 0 ? 'Type a tag' : ''
                              }
                              disabled={isLoading}
                              className="flex-1 min-w-[120px] outline-none bg-transparent text-sm placeholder:text-muted-foreground disabled:cursor-not-allowed disabled:opacity-50"
                            />
                          </div>
                          <Button
                            type="button"
                            variant="outline"
                            className="h-[42px]"
                            onClick={handleAddTag}
                            disabled={isLoading || !tagInput.trim()}
                          >
                            <Plus className="mr-1 h-4 w-4" />
                            Add Tag
                          </Button>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          Type a tag and press Enter (or click Add Tag). Maximum{' '}
                          {MAX_TAGS} tags allowed.
                        </p>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Descriptions */}
              <div className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div>
                  <Controller
                    name="description1"
                    control={control}
                    render={({
                      field: { onChange, value, onBlur },
                      fieldState: { error },
                    }) => (
                      <div className="space-y-2">
                        <FormLabel>
                          Description 1 <span className="text-red-500">*</span>
                        </FormLabel>
                        <SummernoteEditor
                          id="casestudy-description1"
                          placeholder="Enter Description 1"
                          value={value || ''}
                          onChange={onChange}
                          onBlur={onBlur}
                        />
                        {error && (
                          <p className="text-sm text-red-500">
                            {error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>

                <div>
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
                          id="casestudy-description2"
                          placeholder="Enter Description 2"
                          value={value || ''}
                          onChange={onChange}
                          onBlur={onBlur}
                        />
                        {error && (
                          <p className="text-sm text-red-500">
                            {error.message}
                          </p>
                        )}
                      </div>
                    )}
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/casestudies')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                onClick={handleNextTab}
                disabled={isLoading}
              >
                Next
              </Button>
            </div>
          </TabsContent>

          {/* MEDIA TAB */}
          <TabsContent value="media" className="pt-4 space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-medium">Case Study Media</h3>
                  <p className="text-xs text-muted-foreground">
                    Add images or videos with display sequence and alt text.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleAddMedia}
                  disabled={isLoading}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Media
                </Button>
              </div>

              {visibleMediaIndexes.length === 0 ? (
                <div
                  onClick={handleAddMedia}
                  className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30 transition-colors"
                >
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                  No media items added yet. Click &quot;Add Media&quot; to
                  upload images or videos.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {visibleMediaIndexes.map((index) => {
                    const fieldItem = fields[index];
                    const row = mediaRows[index] || {};
                    const mediaType = row.mediaType || 'image';
                    const previewSrc = getMediaPreviewSrc(index);
                    const hasFile = Boolean(previewSrc);
                    // Existing media: pencil replaces the file. New media: X clears it.
                    const showClear = hasFile && !row.isExisting;
                    const rowErrors =
                      form.formState.errors.caseStudyMedia?.[index];

                    return (
                      <div
                        key={fieldItem.id}
                        className="relative flex flex-col gap-3 rounded-lg border bg-gray-50/60 p-3"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white text-red-500 hover:text-red-700 hover:bg-red-50 border shadow-sm z-10"
                          onClick={() => handleRemoveMediaRow(index)}
                          disabled={isLoading}
                          title="Remove media"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>

                        {/* Media Type */}
                        <div className="space-y-1">
                          <FormLabel className="text-xs">Media Type</FormLabel>
                          <Select
                            value={mediaType}
                            disabled={
                              isLoading ||
                              Boolean(row.isExisting && row.filePath)
                            }
                            onValueChange={(value) => {
                              setValue(
                                `caseStudyMedia.${index}.mediaType`,
                                value,
                                { shouldValidate: true },
                              );
                              setValue(`caseStudyMedia.${index}.file`, null, {
                                shouldValidate: true,
                              });
                              const previewKey = getPreviewKey(index);
                              setMediaPreviews((prev) => {
                                const next = { ...prev };
                                delete next[previewKey];
                                return next;
                              });
                              trigger('caseStudyMedia');
                            }}
                          >
                            <SelectTrigger className="bg-white h-9">
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="image">Image</SelectItem>
                              <SelectItem value="video">Video</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        {/* File Preview & Upload (pencil / X badge like cover image) */}
                        <div className="space-y-1.5">
                          <div className="relative">
                            <div
                              className="relative flex h-32 w-full items-center justify-center overflow-hidden rounded-md border bg-white cursor-pointer"
                              onClick={() => {
                                if (hasFile && mediaType === 'image') {
                                  setPreviewModalUrl(previewSrc);
                                } else if (!hasFile && !isLoading) {
                                  handleMediaFileUpload(index);
                                }
                              }}
                            >
                              {hasFile ? (
                                mediaType === 'video' ? (
                                  <video
                                    src={previewSrc}
                                    controls
                                    className="h-full w-full object-cover"
                                  />
                                ) : (
                                  <img
                                    src={previewSrc}
                                    alt={
                                      row.imageAlt ||
                                      watch('name') ||
                                      'Case Study Media'
                                    }
                                    className="h-full w-full object-cover"
                                  />
                                )
                              ) : (
                                <div className="text-center text-gray-400 p-2">
                                  {mediaType === 'video' ? (
                                    <Video className="mx-auto h-8 w-8" />
                                  ) : (
                                    <ImageIcon className="mx-auto h-8 w-8" />
                                  )}
                                  <p className="text-xs mt-1">
                                    Click to upload {mediaType}
                                  </p>
                                </div>
                              )}
                            </div>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="absolute -top-1.5 -right-1.5 h-6 w-6 rounded-full p-0 bg-white border shadow-sm z-10"
                              onClick={() =>
                                showClear
                                  ? handleClearMediaFile(index)
                                  : handleMediaFileUpload(index)
                              }
                              disabled={isLoading}
                              title={
                                showClear
                                  ? `Remove ${mediaType}`
                                  : hasFile
                                    ? `Replace ${mediaType}`
                                    : `Choose ${mediaType}`
                              }
                            >
                              {showClear ? (
                                <X className="h-3 w-3" />
                              ) : (
                                <Pencil className="h-3 w-3" />
                              )}
                            </Button>
                          </div>

                          {rowErrors?.file && (
                            <p className="text-xs text-red-500">
                              {rowErrors.file.message}
                            </p>
                          )}
                        </div>

                        {/* Image Alt */}
                        <div className="space-y-1">
                          <FormLabel className="text-xs">Image Alt</FormLabel>
                          <Input
                            placeholder="Image alt text"
                            value={row.imageAlt || ''}
                            disabled={isLoading}
                            className="bg-white h-9 text-sm"
                            onChange={(e) => {
                              setValue(
                                `caseStudyMedia.${index}.altEdited`,
                                e.target.value.trim() !== '',
                              );
                              setValue(
                                `caseStudyMedia.${index}.imageAlt`,
                                e.target.value,
                                { shouldValidate: true },
                              );
                            }}
                          />
                        </div>

                        {/* Sequence */}
                        <div className="space-y-1">
                          <FormLabel className="text-xs">
                            Sequence <span className="text-red-500">*</span>
                          </FormLabel>
                          <Input
                            type="number"
                            min={1}
                            step={1}
                            placeholder="1"
                            value={row.sequence ?? ''}
                            disabled={isLoading}
                            className="bg-white h-9 text-sm"
                            onChange={(e) => {
                              const raw = e.target.value;
                              setValue(
                                `caseStudyMedia.${index}.sequence`,
                                raw === '' ? '' : Number(raw),
                                { shouldValidate: true },
                              );
                              trigger('caseStudyMedia');
                            }}
                          />
                          {rowErrors?.sequence && (
                            <p className="text-xs text-red-500">
                              {rowErrors.sequence.message}
                            </p>
                          )}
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
                onClick={() => setCurrentTab('general')}
                disabled={isLoading}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/casestudies')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => setCurrentTab('faqs')}
                disabled={isLoading}
              >
                Next
              </Button>
            </div>
          </TabsContent>

          {/* ================= TAB 3: FAQs ================= */}
          <TabsContent value="faqs" className="pt-4 space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-medium">Case Study FAQs</h3>
                  <p className="text-xs text-muted-foreground">
                    Saved in the FAQ module with type &ldquo;casestudy&rdquo;
                    linked to this case study ID.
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
                  No FAQs added yet. Click &quot;Add New FAQ&quot; to add case
                  study FAQs.
                </div>
              ) : (
                <div className="space-y-4">
                  {faqs.map((faq, idx) => {
                    const faqErrors = form.formState.errors?.faqs?.[idx];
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
                                if (
                                  ['.', ',', 'e', 'E', '+', '-'].includes(e.key)
                                ) {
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
                onClick={() => setCurrentTab('media')}
                disabled={isLoading}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/casestudies')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              {canUpdate && (
                <Button type="submit" disabled={isLoading}>
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </div>
          </TabsContent>
        </Tabs>

        <Dialog
          open={Boolean(previewModalUrl)}
          onOpenChange={(open) => !open && setPreviewModalUrl(null)}
        >
          <DialogContent className="sm:max-w-[80vw] max-h-[85vh] overflow-auto">
            <DialogHeader>
              <DialogTitle>Media Preview</DialogTitle>
            </DialogHeader>
            {previewModalUrl && (
              <img
                src={previewModalUrl}
                alt={watch('name') || 'Preview'}
                className="w-full h-auto max-h-[65vh] object-contain"
              />
            )}
          </DialogContent>
        </Dialog>
      </form>
    </Form>
  );
};

export default CaseStudyEditForm;
