'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateBlog,
  useGetAuthorOptions,
  useGetBlogCaseStudyOptions,
  useGetBlogCategoryOptions,
  useGetBlogServiceOptions,
} from '@/data/blog-api';
import { useCreateSeo } from '@/data/seo-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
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
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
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
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { SEO_SCHEMA_OPTIONS } from '@/app/(protected)/seos/schema/seoSchema';
import { BlogSchema } from '../schema/blogSchema';
import MultiSelectCombobox from './multi-select-combobox';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const MAX_KEYWORDS = 10;
const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const ACCEPTED_VIDEO_EXTENSIONS = '.mp4,.webm,.mov';
const OG_TYPES = ['website', 'article', 'product', 'profile'];
const TWITTER_TYPES = ['summary_large_image', 'summary', 'app', 'player'];
const ROBOT_OPTIONS = [
  'index, follow',
  'noindex, follow',
  'index, nofollow',
  'noindex, nofollow',
];

const parseKeywords = (value) =>
  (value || '')
    .split(',')
    .map((k) => k.trim())
    .filter(Boolean);

const todayLocalDate = () =>
  new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0];

const emptyFaq = (seq = 1) => ({
  question: '',
  answer: '',
  sequence: seq,
  status: true,
});

const emptyMedia = (seq = 1, defaultAlt = '') => ({
  isExisting: false,
  id: null,
  mediaType: 'image',
  filePath: '',
  file: null,
  previewUrl: '',
  imageAlt: defaultAlt,
  altEdited: false,
  sequence: seq,
  removed: false,
});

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

const pickFile = ({ accept, isVideo = false, onPicked }) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (isVideo) {
      if (
        !/^video\//i.test(file.type) &&
        !/\.(mp4|webm|mov)$/i.test(file.name)
      ) {
        showErrorToast('Please select a valid .mp4, .webm, or .mov video');
        return;
      }
      if (file.size > FILE_SIZES.VIDEO) {
        showErrorToast(`Video ${FILE_MESSAGES.VIDEO}`);
        return;
      }
    } else {
      if (
        !ACCEPTED_IMAGE_MIME_TYPES.includes(file.type) &&
        !/\.(jpg|jpeg|png|webp)$/i.test(file.name)
      ) {
        showErrorToast(
          'Please select a valid .jpg, .jpeg, .png, or .webp image',
        );
        return;
      }
      if (file.size > FILE_SIZES.IMAGE) {
        showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
        return;
      }
    }

    onPicked(file, URL.createObjectURL(file));
  };
  input.click();
};

const PAGE_LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English (en)' },
  { value: 'hi', label: 'Hindi (hi)' },
  { value: 'mr', label: 'Marathi (mr)' },
];

const EMPTY_SEO = {
  title: '',
  metaTitle: '',
  metaDescription: '',
  metaKeyword: '',
  primaryKeyword: '',
  secondaryKeywords: '',
  canonicalUrl: '',
  sitemapInclusion: true,
  pageLanguage: 'en',
  ogTitle: '',
  ogDescription: '',
  ogType: 'article',
  ogSiteName: '',
  ogUrl: '',
  ogImage: '',
  ogImageAlt: '',
  ogImageWidth: '',
  ogImageHeight: '',
  ogImageType: '',
  ogImageFile: null,
  twitterTitle: '',
  twitterDescription: '',
  twitterType: 'summary_large_image',
  twitterImageAlt: '',
  twitterSiteHandle: '',
  robot: 'index, follow',
  selectedSchemas: ['articleSchema'],
  organizationSchema: '',
  websiteSchema: '',
  articleSchema: '',
  authorSchema: '',
  serviceSchema: '',
  productSchema: '',
  localBusinessSchema: '',
  breadcrumbListSchema: '',
  faqPageSchema: '',
  eventSchema: '',
  jobPostingSchema: '',
  reviewSchema: '',
  status: true,
};

export default function AiGeneratedBlogPage() {
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState('general');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [authorOpen, setAuthorOpen] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [ogPreview, setOgPreview] = useState('');
  const [isAltEdited, setIsAltEdited] = useState(false);
  const [keywordInput, setKeywordInput] = useState('');
  const [seoValues, setSeoValues] = useState(EMPTY_SEO);

  const { permissions } = usePermission();
  const canAddCategory = permissions.includes(
    'add-contentmanagement-blogcategories',
  );
  const canAddAuthor = permissions.includes('add-contentmanagement-authors');
  const canAddService = permissions.includes('add-websitemanagement-services');
  const canAddCaseStudy = permissions.includes(
    'add-websitemanagement-casestudies',
  );

  const createBlogMutation = useCreateBlog({ silent: true });
  const createSeoMutation = useCreateSeo({ silent: true });
  const isLoading = createBlogMutation.isPending || createSeoMutation.isPending;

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

  const form = useForm({
    resolver: zodResolver(BlogSchema),
    defaultValues: {
      title: '',
      subtitle: '',
      blogCategory: '',
      author: '',
      authorType: '',
      services: [],
      caseStudies: [],
      coverImage: null,
      coverImageAlt: '',
      removeCoverImage: false,
      description1: '',
      description2: '',
      contentLanguage: 'english',
      keyTakeaways: '',
      keywords: '',
      publishDate: todayLocalDate(),
      updateSlug: false,
      status: true,
      blogMedia: [],
      faqs: [],
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger, getValues, formState } = form;
  const blogTitle = watch('title');
  const selectedCategoryId = watch('blogCategory');
  const selectedAuthorId = watch('author');
  const keywordsList = parseKeywords(watch('keywords'));
  const blogMedia = watch('blogMedia') || [];
  const faqs = watch('faqs') || [];
  const generalDesc1 = (watch('description1') || '')
    .replace(/<[^>]*>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .trim();
  const isGeneralValid =
    (blogTitle || '').trim().length >= 2 &&
    Boolean(selectedCategoryId) &&
    generalDesc1.length > 0;

  const selectedCategoryName =
    categories.find((c) => String(c._id) === String(selectedCategoryId))
      ?.name || '';
  const selectedAuthorObj = authors.find(
    (a) => String(a._id) === String(selectedAuthorId),
  );
  const selectedAuthorName = selectedAuthorObj
    ? [selectedAuthorObj.salutation, selectedAuthorObj.name]
        .filter(Boolean)
        .join(' ')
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

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem('aiGeneratedBlog');
      if (!raw) return;
      const parsed = JSON.parse(raw);

      if (parsed?.blog) {
        const b = parsed.blog;
        if (b.title) setValue('title', b.title, { shouldValidate: true });
        if (b.subtitle) setValue('subtitle', b.subtitle);
        if (b.blogCategory) {
          if (parsed.blogCategoryCreated) {
            refetchCategories();
          }
          setValue('blogCategory', String(b.blogCategory), {
            shouldValidate: true,
          });
        }
        if (Array.isArray(b.services) && b.services.length > 0) {
          setValue('services', b.services.map(String), {
            shouldValidate: true,
          });
        }
        if (Array.isArray(b.caseStudies) && b.caseStudies.length > 0) {
          setValue('caseStudies', b.caseStudies.map(String), {
            shouldValidate: true,
          });
        }
        if (b.coverImageAlt) {
          setValue('coverImageAlt', b.coverImageAlt);
          setIsAltEdited(true);
        } else if (b.title) {
          setValue('coverImageAlt', createImageAlt(b.title));
        }
        if (b.description1) {
          setValue('description1', b.description1, { shouldValidate: true });
        }
        if (b.description2) setValue('description2', b.description2);
        if (b.keyTakeaways) setValue('keyTakeaways', b.keyTakeaways);
        if (b.keywords) {
          setValue(
            'keywords',
            Array.isArray(b.keywords) ? b.keywords.join(',') : b.keywords,
          );
        }
        if (b.contentLanguage) {
          setValue('contentLanguage', b.contentLanguage);
        }
      }

      if (Array.isArray(parsed?.faqs) && parsed.faqs.length > 0) {
        setValue(
          'faqs',
          parsed.faqs.map((f, idx) => ({
            question: f.question || '',
            answer: f.answer || '',
            sequence: f.sequence || idx + 1,
            status: f.status !== false,
          })),
        );
      }

      if (parsed?.seo) {
        setSeoValues((prev) => ({
          ...prev,
          ...parsed.seo,
          ogImage: '',
          ogImageFile: null,
        }));
      }
    } catch (error) {
      console.error('Error loading AI generated blog:', error);
    }
  }, [setValue]);

  const updateSeo = (patch) => setSeoValues((prev) => ({ ...prev, ...patch }));

  const handleAddKeyword = () => {
    const incoming = parseKeywords(keywordInput);
    if (incoming.length === 0) return;
    const next = [...parseKeywords(getValues('keywords'))];
    incoming.forEach((kw) => {
      if (
        next.length < MAX_KEYWORDS &&
        !next.some((k) => k.toLowerCase() === kw.toLowerCase())
      ) {
        next.push(kw);
      }
    });
    setValue('keywords', next.join(','), { shouldDirty: true });
    setKeywordInput('');
  };

  const handleRemoveKeyword = (idx) => {
    setValue(
      'keywords',
      parseKeywords(getValues('keywords'))
        .filter((_, i) => i !== idx)
        .join(','),
      { shouldDirty: true },
    );
  };

  const addMedia = () => {
    setValue(
      'blogMedia',
      [
        ...blogMedia,
        emptyMedia(blogMedia.length + 1, createImageAlt(getValues('title'))),
      ],
      { shouldDirty: true },
    );
  };

  const updateMedia = (idx, patch) => {
    setValue(
      'blogMedia',
      blogMedia.map((m, i) => (i === idx ? { ...m, ...patch } : m)),
      { shouldValidate: true, shouldDirty: true },
    );
  };

  const removeMedia = (idx) => {
    setValue(
      'blogMedia',
      blogMedia.filter((_, i) => i !== idx),
      { shouldValidate: true, shouldDirty: true },
    );
  };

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

  const handleFormError = (errors) => {
    if (errors.title || errors.blogCategory || errors.description1) {
      setCurrentTab('general');
    } else if (errors.blogMedia) {
      setCurrentTab('media');
    } else if (errors.faqs) {
      setCurrentTab('faqs');
    }
    showErrorToast('Please fix validation errors before submitting.');
  };

  const onSubmit = async (values) => {
    const pending = parseKeywords(keywordInput);
    const mergedKeywords = [...parseKeywords(values.keywords)];
    pending.forEach((kw) => {
      if (
        mergedKeywords.length < MAX_KEYWORDS &&
        !mergedKeywords.some((k) => k.toLowerCase() === kw.toLowerCase())
      ) {
        mergedKeywords.push(kw);
      }
    });

    try {
      const blogRes = await createBlogMutation.mutateAsync({
        ...values,
        keywords: mergedKeywords.join(','),
      });
      const createdBlogId = blogRes?.data?._id;

      if (createdBlogId) {
        const finalTitle = seoValues.title?.trim() || values.title;
        const finalMetaTitle = seoValues.metaTitle?.trim() || values.title;
        const finalMetaDesc = seoValues.metaDescription?.trim() || '';
        const seoPayload = {
          title: finalTitle,
          type: 'blog',
          fieldId: String(createdBlogId),
          metaTitle: finalMetaTitle,
          metaDescription: finalMetaDesc,
          metaKeyword: seoValues.metaKeyword?.trim() || mergedKeywords.join(','),
          primaryKeyword: seoValues.primaryKeyword?.trim() || '',
          secondaryKeywords: seoValues.secondaryKeywords || '',
          canonicalUrl: seoValues.canonicalUrl?.trim() || '',
          sitemapInclusion: seoValues.sitemapInclusion !== false,
          pageLanguage: seoValues.pageLanguage || 'en',
          ogTitle: seoValues.ogTitle?.trim() || finalMetaTitle,
          ogDescription: seoValues.ogDescription?.trim() || finalMetaDesc,
          ogImage: seoValues.ogImage || '',
          ogImageFile: seoValues.ogImageFile || null,
          ogImageAlt: seoValues.ogImageAlt?.trim() || '',
          ogImageWidth: seoValues.ogImageWidth || '',
          ogImageHeight: seoValues.ogImageHeight || '',
          ogImageType: seoValues.ogImageType || '',
          ogType: seoValues.ogType || 'article',
          ogUrl: seoValues.ogUrl?.trim() || seoValues.canonicalUrl?.trim() || '',
          ogSiteName: seoValues.ogSiteName?.trim() || '',
          twitterTitle: seoValues.twitterTitle?.trim() || finalMetaTitle,
          twitterDescription:
            seoValues.twitterDescription?.trim() || finalMetaDesc,
          twitterImage: seoValues.ogImage || '',
          twitterImageAlt: seoValues.twitterImageAlt?.trim() || '',
          twitterSiteHandle: seoValues.twitterSiteHandle?.trim() || '',
          twitterType: seoValues.twitterType || 'summary_large_image',
          robot: seoValues.robot || 'index, follow',
          selectedSchemas: Array.isArray(seoValues.selectedSchemas)
            ? seoValues.selectedSchemas
            : [],
          organizationSchema: seoValues.organizationSchema || '',
          websiteSchema: seoValues.websiteSchema || '',
          articleSchema: seoValues.articleSchema || '',
          authorSchema: seoValues.authorSchema || '',
          serviceSchema: seoValues.serviceSchema || '',
          productSchema: seoValues.productSchema || '',
          localBusinessSchema: seoValues.localBusinessSchema || '',
          breadcrumbListSchema: seoValues.breadcrumbListSchema || '',
          faqPageSchema: seoValues.faqPageSchema || '',
          eventSchema: seoValues.eventSchema || '',
          jobPostingSchema: seoValues.jobPostingSchema || '',
          reviewSchema: seoValues.reviewSchema || '',
          status: seoValues.status !== false,
        };
        await createSeoMutation.mutateAsync(seoPayload);
      }

      toast.custom(
        () => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Added Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );

      sessionStorage.removeItem('aiGeneratedBlog');
      sessionStorage.removeItem('aiSelectedTopic');
      sessionStorage.removeItem('aiBlogContext');
      router.push('/blogs');
    } catch {
      /* toast handled by mutation */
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
            <TabsTrigger
              value="seo"
              disabled={!isGeneralValid}
              className="disabled:opacity-50 disabled:cursor-not-allowed"
            >
              SEO
            </TabsTrigger>
          </TabsList>

          {/* ================= TAB 1: GENERAL DETAILS ================= */}
          <TabsContent value="general" className="pt-4 space-y-6">
            <div className="grid grid-cols-12 gap-6 rounded-lg border bg-card p-6 shadow-sm">
              {/* Cover Image + Status + Publish Date */}
              <div className="col-span-12 md:col-span-3 flex flex-col items-center justify-start gap-4 border-b md:border-b-0 md:border-r pb-6 md:pb-0 md:pr-6">
                <FormLabel className="mb-1 flex flex-col items-center gap-0.5 text-center">
                  <span>Cover Image</span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    Recommended image size: 1400 × 700 px
                  </span>
                  <span className="text-[11px] font-normal text-muted-foreground">
                    Aspect Ratio: 2:1
                  </span>
                </FormLabel>
                <div className="relative">
                  <div
                    className={cn(
                      'flex h-28 w-28 items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
                      !coverPreview && !isLoading && 'cursor-pointer',
                    )}
                    onClick={
                      coverPreview || isLoading
                        ? undefined
                        : () =>
                            pickFile({
                              accept: ACCEPTED_IMAGE_EXTENSIONS,
                              onPicked: (file, url) => {
                                setCoverPreview(url);
                                setValue('coverImage', file, {
                                  shouldValidate: true,
                                });
                              },
                            })
                    }
                  >
                    {coverPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={coverPreview}
                        alt={watch('coverImageAlt') || blogTitle || 'Cover'}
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
                    onClick={
                      coverPreview
                        ? () => {
                            setCoverPreview(null);
                            setValue('coverImage', null, {
                              shouldValidate: true,
                            });
                          }
                        : () =>
                            pickFile({
                              accept: ACCEPTED_IMAGE_EXTENSIONS,
                              onPicked: (file, url) => {
                                setCoverPreview(url);
                                setValue('coverImage', file, {
                                  shouldValidate: true,
                                });
                              },
                            })
                    }
                    disabled={isLoading}
                  >
                    {coverPreview ? (
                      <X className="h-3 w-3" />
                    ) : (
                      <Pencil className="h-3 w-3" />
                    )}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground text-center">
                  Click to {coverPreview ? 'remove' : 'upload'} image
                </p>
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
                            max={todayLocalDate()}
                            disabled={isLoading}
                            {...field}
                          />
                        </FormControl>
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
                            onChange={(e) => {
                              setIsAltEdited(e.target.value.trim() !== '');
                              field.onChange(e.target.value);
                            }}
                          />
                        </FormControl>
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
                                    ? 'Loading...'
                                    : selectedAuthorName || 'Select Author'}
                                </span>
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[280px] p-0"
                            align="start"
                          >
                            <Command>
                              <CommandInput
                                placeholder="Search authors..."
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
                                            setValue('author', String(a._id));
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
                                    ? 'Loading...'
                                    : selectedCategoryName || 'Select Category'}
                                </span>
                                <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                              </Button>
                            </FormControl>
                          </PopoverTrigger>
                          <PopoverContent
                            className="w-[280px] p-0"
                            align="start"
                          >
                            <Command>
                              <CommandInput
                                placeholder="Search categories..."
                                className="h-9"
                              />
                              <CommandList>
                                <ScrollArea>
                                  <CommandEmpty className="py-6 text-center text-sm">
                                    No category found.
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
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="hindi">Hindi</SelectItem>
                            <SelectItem value="marathi">Marathi</SelectItem>
                          </SelectContent>
                        </Select>
                      </FormItem>
                    )}
                  />
                </div>
                */}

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

                <div className="col-span-12">
                  <FormLabel>Keywords</FormLabel>
                  <div className="flex items-start gap-2 mt-1.5">
                    <div className="flex flex-1 flex-wrap items-center gap-2 p-2 border border-input rounded-md bg-background min-h-[40px]">
                      {keywordsList.map((kw, idx) => (
                        <span
                          key={`${kw}-${idx}`}
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 bg-primary/10 text-primary rounded-full text-xs"
                        >
                          {kw}
                          <button
                            type="button"
                            onClick={() => handleRemoveKeyword(idx)}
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
                        className="flex-1 min-w-[120px] outline-none bg-transparent text-sm"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddKeyword}
                      disabled={!keywordInput.trim()}
                    >
                      <Plus className="h-4 w-4 mr-1" /> Add
                    </Button>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Type a keyword and press Enter (or click Add Keyword). Maximum {MAX_KEYWORDS} keywords allowed.
                  </p>
                </div>
              </div>

              <div className="col-span-12">
                <Controller
                  name="keyTakeaways"
                  control={control}
                  render={({ field: { onChange, value, onBlur } }) => (
                    <div className="space-y-2">
                      <FormLabel>Key Takeaways</FormLabel>
                      <SummernoteEditor
                        id="ai-blog-takeaways"
                        placeholder="Enter key takeaways..."
                        value={value || ''}
                        onChange={onChange}
                        onBlur={onBlur}
                      />
                    </div>
                  )}
                />
              </div>

              <div className="col-span-12 grid grid-cols-1 lg:grid-cols-2 gap-6 pt-2">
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
                        id="ai-blog-desc1"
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
                        id="ai-blog-desc2"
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
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={async () => {
                  const ok = await trigger([
                    'title',
                    'blogCategory',
                    'description1',
                  ]);
                  if (ok) setCurrentTab('media');
                }}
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
                    Add images or videos with sequence and alt text.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={addMedia}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Media
                </Button>
              </div>

              {blogMedia.length === 0 ? (
                <div
                  onClick={addMedia}
                  className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30"
                >
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 opacity-60" />
                  No media added yet. Click &quot;Add Media&quot; to add items.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {blogMedia.map((row, idx) => {
                    const isVideo = row.mediaType === 'video';
                    return (
                      <div
                        key={idx}
                        className="relative rounded-lg border bg-gray-50/40 p-3 space-y-3"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white text-red-500"
                          onClick={() => removeMedia(idx)}
                        >
                          <Trash className="h-3 w-3" />
                        </Button>
                        <div className="relative">
                          <div
                            className="flex h-36 w-full items-center justify-center overflow-hidden rounded-lg border bg-gray-100 cursor-pointer"
                            onClick={() =>
                              pickFile({
                                accept: isVideo
                                  ? ACCEPTED_VIDEO_EXTENSIONS
                                  : ACCEPTED_IMAGE_EXTENSIONS,
                                isVideo,
                                onPicked: (file, url) =>
                                  updateMedia(idx, { file, previewUrl: url }),
                              })
                            }
                          >
                            {row.previewUrl ? (
                              isVideo ? (
                                <video
                                  src={row.previewUrl}
                                  className="h-full w-full object-cover"
                                  controls
                                />
                              ) : (
                                // eslint-disable-next-line @next/next/no-img-element
                                <img
                                  src={row.previewUrl}
                                  alt={row.imageAlt || 'Media'}
                                  className="h-full w-full object-cover"
                                />
                              )
                            ) : isVideo ? (
                              <Video className="h-8 w-8 text-gray-400" />
                            ) : (
                              <ImageIcon className="h-8 w-8 text-gray-400" />
                            )}
                          </div>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                          <Select
                            value={row.mediaType}
                            onValueChange={(val) =>
                              updateMedia(idx, {
                                mediaType: val,
                                file: null,
                                previewUrl: '',
                              })
                            }
                          >
                            <SelectTrigger className="bg-white h-8 text-xs">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="image">Image</SelectItem>
                              <SelectItem value="video">Video</SelectItem>
                            </SelectContent>
                          </Select>
                          <Input
                            type="number"
                            min={1}
                            step={1}
                            value={row.sequence}
                            onChange={(e) =>
                              updateMedia(idx, {
                                sequence: e.target.value.replace(/\D/g, ''),
                              })
                            }
                            placeholder="Seq"
                            className="bg-white h-8 text-xs"
                          />
                        </div>
                        <Input
                          value={row.imageAlt}
                          onChange={(e) =>
                            updateMedia(idx, {
                              imageAlt: e.target.value,
                              altEdited: true,
                            })
                          }
                          placeholder="Image Alt"
                          className="bg-white h-8 text-xs"
                        />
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
              >
                Previous
              </Button>
              <Button
                type="button"
                variant="primary"
                onClick={() => setCurrentTab('faqs')}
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
                    Saved in the FAQ module with type &ldquo;blog&rdquo;.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={addFaq}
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
                        key={idx}
                        className="rounded-lg border bg-gray-50/40 p-4 space-y-3"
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
              <Button
                type="button"
                variant="primary"
                onClick={() => setCurrentTab('seo')}
              >
                Next
              </Button>
            </div>
          </TabsContent>

          {/* ================= TAB 4: SEO ================= */}
          <TabsContent value="seo" className="pt-4 space-y-6">
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <h3 className="text-base font-semibold">Basic SEO Details</h3>
              <div className="grid grid-cols-12 gap-4">
                {/* Row 1: Type (3) | Target Blog (4) | Page Language (3) | Status (2) */}
                <div className="col-span-12 sm:col-span-6 md:col-span-3">
                  <FormLabel>
                    Type <span className="text-red-500">*</span>
                  </FormLabel>
                  <Select value="blog" disabled>
                    <SelectTrigger className="mt-1.5">
                      <SelectValue placeholder="Blog" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="blog">Blog</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-12 sm:col-span-6 md:col-span-4">
                  <FormLabel>Target Blog</FormLabel>
                  <Input
                    className="mt-1.5"
                    value={blogTitle || ''}
                    placeholder="Same as blog title"
                    disabled
                  />
                </div>

                <div className="col-span-12 sm:col-span-6 md:col-span-3">
                  <FormLabel>Page Language</FormLabel>
                  <Select
                    value={seoValues.pageLanguage || 'en'}
                    onValueChange={(val) => updateSeo({ pageLanguage: val })}
                    disabled={isLoading}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {PAGE_LANGUAGE_OPTIONS.map((lang) => (
                        <SelectItem key={lang.value} value={lang.value}>
                          {lang.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-12 sm:col-span-6 md:col-span-2">
                  <FormLabel>Status</FormLabel>
                  <Select
                    value={seoValues.status !== false ? 'true' : 'false'}
                    onValueChange={(val) =>
                      updateSeo({ status: val === 'true' })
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

                {/* Row 2: Title (6) | Meta Title (6) */}
                <div className="col-span-12 md:col-span-6">
                  <FormLabel>
                    Title <span className="text-red-500">*</span>
                  </FormLabel>
                  <Input
                    className="mt-1.5"
                    value={seoValues.title}
                    onChange={(e) => updateSeo({ title: e.target.value })}
                    placeholder="Enter SEO title"
                    disabled={isLoading}
                  />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <FormLabel>
                    Meta Title <span className="text-red-500">*</span>
                  </FormLabel>
                  <Input
                    className="mt-1.5"
                    value={seoValues.metaTitle}
                    onChange={(e) => updateSeo({ metaTitle: e.target.value })}
                    placeholder="Enter meta title"
                    disabled={isLoading}
                  />
                </div>

                {/* Row 3: Canonical URL (6) | Meta Robots (3) | Sitemap Inclusion (3) */}
                <div className="col-span-12 md:col-span-6">
                  <FormLabel>Canonical URL</FormLabel>
                  <Input
                    className="mt-1.5"
                    noAutoCapitalize
                    value={seoValues.canonicalUrl}
                    onChange={(e) =>
                      updateSeo({ canonicalUrl: e.target.value })
                    }
                    placeholder="https://example.com/blogs/your-slug"
                    disabled={isLoading}
                  />
                </div>

                <div className="col-span-12 sm:col-span-6 md:col-span-3">
                  <FormLabel>Meta Robots</FormLabel>
                  <Select
                    value={seoValues.robot}
                    onValueChange={(val) => updateSeo({ robot: val })}
                    disabled={isLoading}
                  >
                    <SelectTrigger className="mt-1.5">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {ROBOT_OPTIONS.map((r) => (
                        <SelectItem key={r} value={r}>
                          {r}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-12 sm:col-span-6 md:col-span-3 flex flex-col items-center justify-end gap-2 pb-1.5">
                  <FormLabel className="text-sm font-medium text-center">
                    Sitemap Inclusion
                  </FormLabel>
                  <Switch
                    checked={seoValues.sitemapInclusion !== false}
                    onCheckedChange={(checked) =>
                      updateSeo({ sitemapInclusion: checked })
                    }
                    disabled={isLoading}
                  />
                </div>

                {/* Row 4: Primary Keyword (6) | Secondary Keywords (6) */}
                <div className="col-span-12 md:col-span-6">
                  <FormLabel>Primary Keyword</FormLabel>
                  <Textarea
                    rows={3}
                    className="mt-1.5"
                    value={seoValues.primaryKeyword}
                    onChange={(e) =>
                      updateSeo({ primaryKeyword: e.target.value })
                    }
                    placeholder="Enter primary keyword"
                    disabled={isLoading}
                  />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <FormLabel>Secondary Keywords</FormLabel>
                  <Textarea
                    rows={3}
                    className="mt-1.5"
                    value={seoValues.secondaryKeywords}
                    onChange={(e) =>
                      updateSeo({ secondaryKeywords: e.target.value })
                    }
                    placeholder="keyword1, keyword2, keyword3"
                    disabled={isLoading}
                  />
                </div>

                {/* Row 5: Meta Description (6) | Meta Keywords (6) */}
                <div className="col-span-12 md:col-span-6">
                  <FormLabel>
                    Meta Description <span className="text-red-500">*</span>
                  </FormLabel>
                  <Textarea
                    rows={3}
                    className="mt-1.5"
                    value={seoValues.metaDescription}
                    onChange={(e) =>
                      updateSeo({ metaDescription: e.target.value })
                    }
                    placeholder="Enter meta description"
                    disabled={isLoading}
                  />
                </div>

                <div className="col-span-12 md:col-span-6">
                  <FormLabel>Meta Keywords</FormLabel>
                  <Textarea
                    rows={3}
                    className="mt-1.5"
                    value={seoValues.metaKeyword}
                    onChange={(e) => updateSeo({ metaKeyword: e.target.value })}
                    placeholder="keyword1, keyword2, keyword3"
                    disabled={isLoading}
                  />
                </div>
              </div>
            </div>

            {/* Full-width centered OG Image & Twitter Image Card */}
            <div className="rounded-lg border bg-card p-6 shadow-sm flex flex-col items-center justify-center">
              <FormLabel className="mb-3 text-center">
                OG Image &amp; Twitter Image
              </FormLabel>
              <div className="relative">
                <div
                  className={cn(
                    'flex h-28 w-28 items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
                    !ogPreview && !isLoading && 'cursor-pointer',
                  )}
                  onClick={
                    ogPreview || isLoading
                      ? undefined
                      : () =>
                          pickFile({
                            accept: ACCEPTED_IMAGE_EXTENSIONS,
                            onPicked: (file, url) => {
                              setOgPreview(url);
                              const img = new window.Image();
                              img.onload = () => {
                                updateSeo({
                                  ogImageFile: file,
                                  ogImage: file.name,
                                  ogImageWidth: String(img.naturalWidth || ''),
                                  ogImageHeight: String(
                                    img.naturalHeight || '',
                                  ),
                                  ogImageType: file.type || '',
                                });
                              };
                              img.onerror = () => {
                                updateSeo({
                                  ogImageFile: file,
                                  ogImage: file.name,
                                  ogImageWidth: '',
                                  ogImageHeight: '',
                                  ogImageType: file.type || '',
                                });
                              };
                              img.src = url;
                            },
                          })
                  }
                >
                  {ogPreview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={ogPreview}
                      alt="OG Image & Twitter Image"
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
                  onClick={
                    ogPreview
                      ? () => {
                          setOgPreview('');
                          updateSeo({
                            ogImageFile: null,
                            ogImage: '',
                            ogImageWidth: '',
                            ogImageHeight: '',
                            ogImageType: '',
                          });
                        }
                      : () =>
                          pickFile({
                            accept: ACCEPTED_IMAGE_EXTENSIONS,
                            onPicked: (file, url) => {
                              setOgPreview(url);
                              const img = new window.Image();
                              img.onload = () => {
                                updateSeo({
                                  ogImageFile: file,
                                  ogImage: file.name,
                                  ogImageWidth: String(img.naturalWidth || ''),
                                  ogImageHeight: String(
                                    img.naturalHeight || '',
                                  ),
                                  ogImageType: file.type || '',
                                });
                              };
                              img.onerror = () => {
                                updateSeo({
                                  ogImageFile: file,
                                  ogImage: file.name,
                                  ogImageWidth: '',
                                  ogImageHeight: '',
                                  ogImageType: file.type || '',
                                });
                              };
                              img.src = url;
                            },
                          })
                  }
                  disabled={isLoading}
                >
                  {ogPreview ? (
                    <X className="h-3 w-3" />
                  ) : (
                    <Pencil className="h-3 w-3" />
                  )}
                </Button>
              </div>
              <p className="text-xs text-muted-foreground mt-2 text-center">
                Click to {ogPreview ? 'remove' : 'upload'} photo
              </p>

              <div className="w-full grid grid-cols-12 gap-6 mt-6 pt-6 border-t">
                {/* Open Graph (OG) Tags */}
                <div className="col-span-12 lg:col-span-6 space-y-4 border-b pb-6 lg:border-b-0 lg:pb-0 lg:border-r lg:pr-6">
                  <h3 className="text-base font-semibold">
                    Open Graph (OG) Tags
                  </h3>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12">
                      <FormLabel>
                        OG Title <span className="text-red-500">*</span>
                      </FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogTitle}
                        onChange={(e) => updateSeo({ ogTitle: e.target.value })}
                        placeholder="Enter OG title"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>
                        OG Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        value={seoValues.ogType}
                        onValueChange={(val) => updateSeo({ ogType: val })}
                        disabled={isLoading}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {OG_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>OG Site Name</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogSiteName}
                        onChange={(e) =>
                          updateSeo({ ogSiteName: e.target.value })
                        }
                        placeholder="Site name"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>OG URL</FormLabel>
                      <Input
                        className="mt-1.5"
                        noAutoCapitalize
                        value={seoValues.ogUrl}
                        onChange={(e) => updateSeo({ ogUrl: e.target.value })}
                        placeholder="https://example.com/blogs/your-slug"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>OG Image Alt</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogImageAlt}
                        onChange={(e) =>
                          updateSeo({ ogImageAlt: e.target.value })
                        }
                        placeholder="Enter OG image alt text"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-4">
                      <FormLabel>OG Image Width</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogImageWidth}
                        placeholder="Auto"
                        readOnly
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-4">
                      <FormLabel>OG Image Height</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogImageHeight}
                        placeholder="Auto"
                        readOnly
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-4">
                      <FormLabel>OG Image Type</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.ogImageType}
                        placeholder="Auto"
                        readOnly
                        noAutoCapitalize
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12">
                      <FormLabel>
                        OG Description <span className="text-red-500">*</span>
                      </FormLabel>
                      <Textarea
                        rows={3}
                        className="mt-1.5"
                        value={seoValues.ogDescription}
                        onChange={(e) =>
                          updateSeo({ ogDescription: e.target.value })
                        }
                        placeholder="Enter OG description"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>

                {/* Twitter Card Tags */}
                <div className="col-span-12 lg:col-span-6 space-y-4">
                  <h3 className="text-base font-semibold">Twitter Card Tags</h3>
                  <div className="grid grid-cols-12 gap-4">
                    <div className="col-span-12">
                      <FormLabel>
                        Twitter Title <span className="text-red-500">*</span>
                      </FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.twitterTitle}
                        onChange={(e) =>
                          updateSeo({ twitterTitle: e.target.value })
                        }
                        placeholder="Enter Twitter title"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>
                        Twitter Card Type{' '}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        value={seoValues.twitterType}
                        onValueChange={(val) => updateSeo({ twitterType: val })}
                        disabled={isLoading}
                      >
                        <SelectTrigger className="mt-1.5">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {TWITTER_TYPES.map((t) => (
                            <SelectItem key={t} value={t}>
                              {t}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="col-span-12 sm:col-span-6">
                      <FormLabel>Twitter Site Handle</FormLabel>
                      <Input
                        className="mt-1.5"
                        noAutoCapitalize
                        value={seoValues.twitterSiteHandle}
                        onChange={(e) =>
                          updateSeo({ twitterSiteHandle: e.target.value })
                        }
                        placeholder="@yourhandle"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12">
                      <FormLabel>Twitter Image Alt</FormLabel>
                      <Input
                        className="mt-1.5"
                        value={seoValues.twitterImageAlt}
                        onChange={(e) =>
                          updateSeo({ twitterImageAlt: e.target.value })
                        }
                        placeholder="Enter Twitter image alt text"
                        disabled={isLoading}
                      />
                    </div>
                    <div className="col-span-12">
                      <FormLabel>
                        Twitter Description{' '}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <Textarea
                        rows={3}
                        className="mt-1.5"
                        value={seoValues.twitterDescription}
                        onChange={(e) =>
                          updateSeo({ twitterDescription: e.target.value })
                        }
                        placeholder="Enter Twitter description"
                        disabled={isLoading}
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Schema Markup Card */}
            <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <h3 className="text-base font-semibold">Schema Markup</h3>
                  <a
                    href="https://www.hyplap.com/SEOSchemaGenerator.html"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block mt-1 text-sm font-semibold text-primary cursor-pointer no-underline"
                  >
                    Click here to generate the schema
                  </a>
                </div>
                <div className="w-full sm:w-[320px]">
                  <MultiSelectCombobox
                    options={SEO_SCHEMA_OPTIONS}
                    value={seoValues.selectedSchemas || []}
                    onChange={(next) => updateSeo({ selectedSchemas: next })}
                    getLabel={(item) => item.label}
                    placeholder="Select Schemas"
                    searchPlaceholder="Search Schemas..."
                    emptyText="No schema found."
                    disabled={isLoading}
                  />
                </div>
              </div>

              {Array.isArray(seoValues.selectedSchemas) &&
                seoValues.selectedSchemas.length > 0 && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    {seoValues.selectedSchemas.map((schemaKey) => {
                      const meta = SEO_SCHEMA_OPTIONS.find(
                        (opt) => opt._id === schemaKey,
                      );
                      if (!meta) return null;
                      return (
                        <div key={schemaKey}>
                          <FormLabel>{meta.label} Schema</FormLabel>
                          <Textarea
                            rows={4}
                            className="mt-1.5"
                            value={seoValues[schemaKey] || ''}
                            onChange={(e) =>
                              updateSeo({ [schemaKey]: e.target.value })
                            }
                            placeholder={meta.placeholder}
                            disabled={isLoading}
                          />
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
                onClick={() => setCurrentTab('faqs')}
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
                {isLoading ? 'Saving...' : 'Save Blog & SEO'}
              </Button>
            </div>
          </TabsContent>
        </Tabs>
      </form>
    </Form>
  );
}
