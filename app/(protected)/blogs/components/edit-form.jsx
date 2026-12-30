'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useGetAuthorOptions,
  useGetBlogCaseStudyOptions,
  useGetBlogCategoryOptions,
  useGetBlogServiceOptions,
  useUpdateBlog,
} from '@/data/blog-api';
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
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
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
import { BlogSchema } from '../schema/blogSchema';
import MultiSelectCombobox from './multi-select-combobox';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const MAX_KEYWORDS = 15;
const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_VIDEO_EXTENSIONS = '.mp4,.webm,.mov';

const CONTENT_LANGUAGES = [
  { value: 'english', label: 'English' },
  { value: 'hindi', label: 'Hindi' },
  { value: 'marathi', label: 'Marathi' },
];

const parseKeywords = (value) =>
  (value || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toISOString().slice(0, 10);
};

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

const emptyFaq = (seq = 1) => ({
  question: '',
  answer: '',
  sequence: seq,
  status: true,
});

function PencilImageUpload({ label, src, alt, disabled, onUpload, onRemove }) {
  const hasImage = Boolean(src);
  return (
    <div className="flex flex-col items-center">
      {label ? <FormLabel className="mb-2">{label}</FormLabel> : null}
      <div className="relative">
        <div
          className={cn(
            'h-28 w-28 flex items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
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
      <p className="text-[11px] text-muted-foreground mt-1.5 text-center">
        Click to {hasImage ? 'remove' : 'upload'} image
      </p>
    </div>
  );
}

export default function BlogUpdateForm({ blog }) {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState('general');
  const [coverPreview, setCoverPreview] = useState(
    blog?.coverImage ? resolveFileUrl(blog.coverImage) : null,
  );
  const [mediaPreviews, setMediaPreviews] = useState({});
  const [isAltEdited, setIsAltEdited] = useState(Boolean(blog?.coverImageAlt));
  const [keywordInput, setKeywordInput] = useState('');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [authorOpen, setAuthorOpen] = useState(false);

  const { permissions } = usePermission();
  const canAddCategory = permissions.includes(
    'add-contentmanagement-blogcategories',
  );
  const canAddAuthor = permissions.includes('add-contentmanagement-authors');

  const updateMutation = useUpdateBlog();
  const isLoading = updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(BlogSchema),
    defaultValues: {
      title: blog?.title || '',
      slug: blog?.slug || '',
      subtitle: blog?.subtitle || '',
      blogCategory: String(blog?.blogCategory?._id || blog?.blogCategory || ''),
      author: String(blog?.author?._id || blog?.author || ''),
      authorType: blog?.authorType || '',
      services: Array.isArray(blog?.services)
        ? blog.services.map((s) => String(s?._id || s))
        : [],
      caseStudies: Array.isArray(blog?.caseStudies)
        ? blog.caseStudies.map((c) => String(c?._id || c))
        : [],
      coverImage: null,
      coverImageAlt: blog?.coverImageAlt || '',
      removeCoverImage: false,
      description1: blog?.description1 || '',
      description2: blog?.description2 || '',
      contentLanguage: blog?.contentLanguage || 'english',
      keyTakeaways: blog?.keyTakeaways || '',
      keywords: blog?.keywords || '',
      publishDate: toDateInput(blog?.publishDate),
      updateSlug: false,
      status: blog?.status !== false,
      blogMedia: Array.isArray(blog?.blogMedia)
        ? blog.blogMedia.map((m, idx) => ({
            isExisting: true,
            id: m._id || null,
            mediaType: m.mediaType || 'image',
            filePath: m.filePath || '',
            file: null,
            imageAlt: m.imageAlt || '',
            altEdited: Boolean(m.imageAlt),
            sequence: m.sequence ?? idx + 1,
            removed: false,
          }))
        : [],
      faqs: Array.isArray(blog?.faqs)
        ? blog.faqs.map((f, idx) => ({
            _id: f._id,
            question: f.question || '',
            answer: f.answer || '',
            sequence: f.sequence ?? idx + 1,
            status: f.status !== false,
          }))
        : [],
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger, getValues, formState } = form;
  const { fields, append, remove } = useFieldArray({
    control,
    name: 'blogMedia',
  });

  const mediaRows = watch('blogMedia') || [];
  const faqs = watch('faqs') || [];
  const blogTitle = watch('title') || '';
  const blogCategoryId = watch('blogCategory') || '';
  const authorId = watch('author') || '';
  const keywordsList = parseKeywords(watch('keywords'));
  const desc1Plain = (watch('description1') || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  const isGeneralValid =
    blogTitle.trim().length >= 2 &&
    Boolean(blogCategoryId) &&
    desc1Plain.length > 0;

  const {
    data: categories = [],
    isLoading: isCategoriesLoading,
    refetch: refetchCategories,
  } = useGetBlogCategoryOptions();
  const {
    data: authors = [],
    isLoading: isAuthorsLoading,
    refetch: refetchAuthors,
  } = useGetAuthorOptions();
  const {
    data: services = [],
    isLoading: isServicesLoading,
    refetch: refetchServices,
  } = useGetBlogServiceOptions();
  const {
    data: caseStudies = [],
    isLoading: isCaseStudiesLoading,
    refetch: refetchCaseStudies,
  } = useGetBlogCaseStudyOptions();
  const canAddService = permissions.includes('add-websitemanagement-services');
  const canAddCaseStudy = permissions.includes(
    'add-websitemanagement-casestudies',
  );

  const selectedCategoryName =
    categories.find((c) => String(c._id) === String(blogCategoryId))?.name ||
    '';
  const selectedAuthor = authors.find(
    (a) => String(a._id) === String(authorId),
  );
  const selectedAuthorName = selectedAuthor
    ? [selectedAuthor.salutation, selectedAuthor.name].filter(Boolean).join(' ')
    : '';

  useEffect(() => {
    const handleFocus = () => {
      refetchCategories();
      refetchAuthors();
      refetchServices();
      refetchCaseStudies();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetchCategories, refetchAuthors]);

  /* ---------------- Keywords ---------------- */
  const saveKeywords = (list) =>
    setValue('keywords', list.join(','), {
      shouldValidate: true,
      shouldDirty: true,
    });

  const handleAddKeyword = () => {
    const incoming = parseKeywords(keywordInput);
    if (!incoming.length) return;
    const next = [...parseKeywords(getValues('keywords'))];
    for (const kw of incoming) {
      if (next.length >= MAX_KEYWORDS) break;
      if (!next.some((k) => k.toLowerCase() === kw.toLowerCase())) {
        next.push(kw);
      }
    }
    saveKeywords(next);
    setKeywordInput('');
  };

  /* ---------------- Cover Image ---------------- */
  const handleCoverUpload = () => {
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
      setCoverPreview(URL.createObjectURL(file));
      setValue('coverImage', file, { shouldValidate: true });
      setValue('removeCoverImage', false);
    };
    input.click();
  };

  /* ---------------- Blog Media ---------------- */
  const getPreviewKey = (index) => fields[index]?.id || `row-${index}`;
  const getMediaSrc = (index) => {
    const key = getPreviewKey(index);
    if (mediaPreviews[key]) return mediaPreviews[key];
    const row = mediaRows[index];
    if (row?.isExisting && row?.filePath) return resolveFileUrl(row.filePath);
    return '';
  };

  const handleAddMedia = () => {
    const activeSeqs = mediaRows
      .filter((r) => !r?.removed)
      .map((r) => Number(r?.sequence) || 0);
    const nextSeq = activeSeqs.length ? Math.max(...activeSeqs) + 1 : 1;
    append({
      isExisting: false,
      id: null,
      mediaType: 'image',
      filePath: '',
      file: null,
      imageAlt: createImageAlt(getValues('title')),
      altEdited: false,
      sequence: nextSeq,
      removed: false,
    });
  };

  const handleMediaFileUpload = (index) => {
    const row = getValues(`blogMedia.${index}`);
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
      const key = getPreviewKey(index);
      setMediaPreviews((prev) => ({
        ...prev,
        [key]: URL.createObjectURL(file),
      }));
      setValue(`blogMedia.${index}.file`, file, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemoveMediaFile = (index) => {
    const key = getPreviewKey(index);
    setMediaPreviews((prev) => {
      const next = { ...prev };
      delete next[key];
      return next;
    });
    setValue(`blogMedia.${index}.file`, null, { shouldValidate: true });
    setValue(`blogMedia.${index}.filePath`, '', { shouldValidate: true });
    setValue(`blogMedia.${index}.isExisting`, false);
  };

  const handleRemoveMediaRow = (index) => {
    handleRemoveMediaFile(index);
    remove(index);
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

  const handleNextFromGeneral = async () => {
    const valid = await trigger([
      'title',
      'blogCategory',
      'description1',
      'status',
    ]);
    if (valid) setCurrentTab('media');
  };

  const handleFormError = (errors) => {
    if (errors.title || errors.blogCategory || errors.description1) {
      setCurrentTab('general');
    } else if (errors.blogMedia) {
      setCurrentTab('media');
    } else if (errors.faqs) {
      setCurrentTab('faqs');
    }
    showErrorToast('Please fix the validation errors before submitting.');
  };

  const onSubmit = async (values) => {
    const pending = parseKeywords(keywordInput);
    const merged = [...parseKeywords(values.keywords)];
    pending.forEach((kw) => {
      if (
        merged.length < MAX_KEYWORDS &&
        !merged.some((k) => k.toLowerCase() === kw.toLowerCase())
      ) {
        merged.push(kw);
      }
    });

    try {
      await updateMutation.mutateAsync({
        id: blog._id,
        values: {
          ...values,
          keywords: merged.join(','),
        },
      });
      router.push('/blogs');
    } catch {
      /* toast handled in mutation */
    }
  };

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
              disabled={!isGeneralValid}
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Media
            </TabsTrigger>
            <TabsTrigger
              value="faqs"
              disabled={!isGeneralValid}
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              FAQs
            </TabsTrigger>
          </TabsList>

          {/* ================= TAB 1: GENERAL DETAILS ================= */}
          <TabsContent value="general" className="pt-4 space-y-6">
            <div className="grid grid-cols-12 gap-6 rounded-lg border bg-card p-6 shadow-sm">
              {/* Cover Image + Status + Publish Date */}
              <div className="col-span-12 md:col-span-3 flex flex-col items-center justify-start gap-4 border-b md:border-b-0 md:border-r pb-6 md:pb-0 md:pr-6">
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
                  alt={watch('coverImageAlt') || blogTitle || 'Cover Image'}
                  disabled={isLoading}
                  onUpload={handleCoverUpload}
                  onRemove={() => {
                    setCoverPreview(null);
                    setValue('coverImage', null, { shouldValidate: true });
                    setValue('removeCoverImage', true);
                  }}
                />
                <div className="w-full space-y-3 pt-2">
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
                              <SelectValue />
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
                  <FormField
                    control={control}
                    name="publishDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Publish Date</FormLabel>
                        <FormControl>
                          <Input
                            type="date"
                            max={new Date(
                              Date.now() -
                                new Date().getTimezoneOffset() * 60000,
                            )
                              .toISOString()
                              .split('T')[0]}
                            disabled={isLoading}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Fields */}
              <div className="col-span-12 md:col-span-9 grid grid-cols-12 gap-4">
                <div className="col-span-12">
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
                            placeholder="Enter blog title"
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

                  <FormField
                    control={control}
                    name="slug"
                    render={({ field }) => (
                      <FormItem className="mt-4">
                        <FormLabel>Slug</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter blog slug"
                            disabled={isLoading}
                            value={field.value || ''}
                            onBlur={(e) => {
                              const formatted = e.target.value
                                .normalize('NFKD')
                                .replace(/[\u0300-\u036f]/g, '')
                                .toLowerCase()
                                .replace(/&/g, ' and ')
                                .trim()
                                .replace(/[^a-z0-9]+/g, '-')
                                .replace(/^-+|-+$/g, '');
                              field.onChange(formatted);
                              field.onBlur();
                            }}
                            onChange={(e) => field.onChange(e.target.value)}
                            name={field.name}
                            ref={field.ref}
                            className="font-mono text-sm"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                {/* Subtitle (7) & Cover Image Alt (5) */}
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

                {/* Author (6) & Blog Category (6) */}
                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="author"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Author</FormLabel>
                        <Popover open={authorOpen} onOpenChange={setAuthorOpen}>
                          <PopoverTrigger asChild>
                            <FormControl>
                              <Button
                                type="button"
                                variant="outline"
                                role="combobox"
                                disabled={isLoading || isAuthorsLoading}
                                className={cn(
                                  'w-full justify-between font-normal overflow-hidden',
                                  !field.value && 'text-muted-foreground',
                                )}
                              >
                                <span className="truncate flex-1 text-left">
                                  {isAuthorsLoading
                                    ? 'Loading authors...'
                                    : selectedAuthorName || 'Select Author'}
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
                                placeholder="Search Authors..."
                                className="h-9"
                              />
                              <CommandList>
                                <ScrollArea>
                                  <CommandEmpty className="py-6 text-center text-sm">
                                    No author found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {canAddAuthor && (
                                      <CommandItem
                                        onSelect={() => {
                                          window.open(
                                            '/authors',
                                            '_blank',
                                            'noopener,noreferrer',
                                          );
                                          setAuthorOpen(false);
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
                                        setValue('author', '');
                                        setValue('authorType', '');
                                        setAuthorOpen(false);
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
                                    {authors.map((a) => {
                                      const label = [a.salutation, a.name]
                                        .filter(Boolean)
                                        .join(' ');
                                      return (
                                        <CommandItem
                                          value={label}
                                          key={a._id}
                                          onSelect={() => {
                                            setValue('author', String(a._id), {
                                              shouldValidate: true,
                                            });
                                            setValue(
                                              'authorType',
                                              a.source || 'author',
                                            );
                                            setAuthorOpen(false);
                                          }}
                                        >
                                          <Check
                                            className={cn(
                                              'mr-2 h-4 w-4 text-primary',
                                              String(a._id) ===
                                                String(field.value)
                                                ? 'opacity-100'
                                                : 'opacity-0',
                                            )}
                                          />
                                          <span className="truncate flex-1">
                                            {label}
                                          </span>
                                          {a.source === 'teamMember' && (
                                            <span className="ml-2 text-[10px] text-muted-foreground shrink-0">
                                              Team
                                            </span>
                                          )}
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
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="blogCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Blog Category <span className="text-red-500">*</span>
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
                                  'w-full justify-between font-normal overflow-hidden',
                                  !field.value && 'text-muted-foreground',
                                )}
                              >
                                <span className="truncate flex-1 text-left">
                                  {isCategoriesLoading
                                    ? 'Loading categories...'
                                    : selectedCategoryName ||
                                      'Select Blog Category'}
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
                                placeholder="Search Blog Categories..."
                                className="h-9"
                              />
                              <CommandList>
                                <ScrollArea>
                                  <CommandEmpty className="py-6 text-center text-sm">
                                    No blog category found.
                                  </CommandEmpty>
                                  <CommandGroup>
                                    {canAddCategory && (
                                      <CommandItem
                                        onSelect={() => {
                                          window.open(
                                            '/blog-category',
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
                                            'blogCategory',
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
                    )}
                  />
                </div>

                {/* Content Language temporarily commented out (defaults to 'english')
                <div className="col-span-12 sm:col-span-4">
                  <FormField
                    control={control}
                    name="contentLanguage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Content Language</FormLabel>
                        <Select
                          disabled={isLoading}
                          value={field.value || 'english'}
                          onValueChange={field.onChange}
                        >
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {CONTENT_LANGUAGES.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value}>
                                {lang.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                */}

                {/* Services & Case Studies (multi-select) */}
                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="services"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Services</FormLabel>
                        <MultiSelectCombobox
                          options={services}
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

                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={control}
                    name="caseStudies"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Case Studies</FormLabel>
                        <MultiSelectCombobox
                          options={caseStudies}
                          value={field.value}
                          onChange={field.onChange}
                          getLabel={(item) => item?.name || ''}
                          placeholder="Select Case Studies"
                          searchPlaceholder="Search Case Studies..."
                          emptyText="No case study found."
                          loading={isCaseStudiesLoading}
                          loadingText="Loading case studies..."
                          disabled={isLoading}
                          canAddNew={canAddCaseStudy}
                          onAddNew={() =>
                            window.open(
                              '/casestudies/add',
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

                {/* Keywords */}
                <div className="col-span-12">
                  <FormLabel>Keywords</FormLabel>
                  <div className="mt-1.5 flex items-start gap-2">
                    <div className="flex flex-1 flex-wrap items-center gap-1.5 p-2 border border-input rounded-md bg-background min-h-[40px]">
                      {keywordsList.map((kw, i) => (
                        <span
                          key={`${kw}-${i}`}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs"
                        >
                          {kw}
                          <button
                            type="button"
                            onClick={() =>
                              saveKeywords(
                                keywordsList.filter((_, idx) => idx !== i),
                              )
                            }
                            className="hover:text-red-600"
                          >
                            <X className="h-3 w-3" />
                          </button>
                        </span>
                      ))}
                      <input
                        type="text"
                        value={keywordInput}
                        onChange={(e) => setKeywordInput(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' || e.key === ',') {
                            e.preventDefault();
                            handleAddKeyword();
                          }
                        }}
                        placeholder={
                          keywordsList.length === 0 ? 'Type keyword...' : ''
                        }
                        disabled={isLoading}
                        className="flex-1 min-w-[100px] outline-none bg-transparent text-sm"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      className="h-[40px]"
                      onClick={handleAddKeyword}
                      disabled={isLoading || !keywordInput.trim()}
                    >
                      <Plus className="mr-1 h-4 w-4" /> Add
                    </Button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Type a keyword and press Enter (or click Add Keyword). Maximum {MAX_KEYWORDS} keywords allowed.
                  </p>
                </div>
              </div>

              {/* Summernote Editors: Description 1, Description 2, Key Takeaways */}
              <div className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
                <div className="lg:col-span-2">
                  <Controller
                    name="keyTakeaways"
                    control={control}
                    render={({ field: { onChange, value, onBlur } }) => (
                      <div className="space-y-2">
                        <FormLabel>Key Takeaways</FormLabel>
                        <SummernoteEditor
                          id="blog-edit-keyTakeaways"
                          placeholder="Enter Key Takeaways"
                          value={value || ''}
                          onChange={onChange}
                          onBlur={onBlur}
                          height={180}
                        />
                      </div>
                    )}
                  />
                </div>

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
                        id="blog-edit-description1"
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
                  render={({ field: { onChange, value, onBlur } }) => (
                    <div className="space-y-2">
                      <FormLabel>Description 2</FormLabel>
                      <SummernoteEditor
                        id="blog-edit-description2"
                        placeholder="Enter Description 2"
                        value={value || ''}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                    </div>
                  )}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 border-t pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/blogs')}
                disabled={isLoading}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={handleNextFromGeneral}
                disabled={isLoading}
              >
                Next
              </Button>
            </div>
          </TabsContent>

          {/* ================= TAB 2: MEDIA ================= */}
          <TabsContent value="media" className="pt-4 space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-medium">Blog Media</h3>
                  <p className="text-xs text-muted-foreground">
                    Manage images or videos with sequence and alt text.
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

              {fields.length === 0 ? (
                <div
                  onClick={handleAddMedia}
                  className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30"
                >
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                  No media items added yet. Click &quot;Add Media&quot; to
                  upload images or videos.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                  {fields.map((fieldItem, index) => {
                    const row = mediaRows[index] || {};
                    const mediaType = row.mediaType || 'image';
                    const previewSrc = getMediaSrc(index);
                    const hasFile = Boolean(previewSrc);
                    return (
                      <div
                        key={fieldItem.id}
                        className="relative flex flex-col gap-3 rounded-lg border bg-gray-50/60 p-3"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white text-red-500 hover:bg-red-50 border shadow-sm z-10"
                          onClick={() => handleRemoveMediaRow(index)}
                          disabled={isLoading}
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>

                        <div className="space-y-1">
                          <FormLabel className="text-xs">Media Type</FormLabel>
                          <Select
                            value={mediaType}
                            disabled={isLoading}
                            onValueChange={(value) => {
                              setValue(`blogMedia.${index}.mediaType`, value);
                              handleRemoveMediaFile(index);
                            }}
                          >
                            <SelectTrigger className="bg-white h-9">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="image">Image</SelectItem>
                              <SelectItem value="video">Video</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>

                        <div className="relative">
                          <div
                            className="flex h-32 w-full items-center justify-center overflow-hidden rounded-md border bg-white cursor-pointer"
                            onClick={() =>
                              !hasFile &&
                              !isLoading &&
                              handleMediaFileUpload(index)
                            }
                          >
                            {hasFile ? (
                              mediaType === 'video' ? (
                                <video
                                  src={previewSrc}
                                  controls
                                  className="h-full w-full object-cover"
                                />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={previewSrc}
                                  alt={row.imageAlt || blogTitle || 'Media'}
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
                              hasFile
                                ? handleRemoveMediaFile(index)
                                : handleMediaFileUpload(index)
                            }
                            disabled={isLoading}
                          >
                            {hasFile ? (
                              <X className="h-3 w-3" />
                            ) : (
                              <Pencil className="h-3 w-3" />
                            )}
                          </Button>
                        </div>

                        <div className="space-y-1">
                          <FormLabel className="text-xs">Image Alt</FormLabel>
                          <Input
                            className="bg-white h-9 text-sm"
                            value={row.imageAlt || ''}
                            onChange={(e) =>
                              setValue(
                                `blogMedia.${index}.imageAlt`,
                                e.target.value,
                              )
                            }
                            placeholder="Image alt text"
                          />
                        </div>

                        <div className="space-y-1">
                          <FormLabel className="text-xs">Sequence <span className="text-red-500">*</span></FormLabel>
                          <Input
                            type="number"
                            min={1}
                            className="bg-white h-9 text-sm"
                            value={row.sequence ?? ''}
                            onChange={(e) =>
                              setValue(
                                `blogMedia.${index}.sequence`,
                                e.target.value === ''
                                  ? ''
                                  : Number(e.target.value),
                              )
                            }
                          />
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
                onClick={() => router.push('/blogs')}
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
                  <h3 className="text-md font-medium">Blog FAQs</h3>
                  <p className="text-xs text-muted-foreground">
                    Saved in the FAQ module with type &ldquo;blog&rdquo; linked
                    to this blog ID.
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
                  No FAQs added yet. Click &quot;Add New FAQ&quot; to add blog
                  FAQs.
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
                onClick={() => setCurrentTab('media')}
                disabled={isLoading}
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.push('/blogs')}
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
