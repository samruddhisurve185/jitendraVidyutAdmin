'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useGetSeoTargets, useUpdateSeo } from '@/data/seo-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  Pencil,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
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
import { Textarea } from '@/components/ui/textarea';
import MultiSelectCombobox from '@/app/(protected)/blogs/components/multi-select-combobox';
import { SEO_SCHEMA_OPTIONS, SeoSchema } from '../schema/seoSchema';

const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const SEO_TYPES = [
  { value: 'static', label: 'Static (SEO Pages)' },
  { value: 'blog', label: 'Blog' },
  { value: 'service', label: 'Service' },
  { value: 'casestudy', label: 'Case Study' },
  { value: 'team', label: 'Team Member' },
];

const OG_TYPES = ['website', 'article', 'product', 'profile'];
const TWITTER_TYPES = ['summary_large_image', 'summary', 'app', 'player'];
const PAGE_LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English (en)' },
  { value: 'hi', label: 'Hindi (hi)' },
  { value: 'mr', label: 'Marathi (mr)' },
];

const ROBOT_OPTIONS = [
  'index, follow',
  'noindex, follow',
  'index, nofollow',
  'noindex, nofollow',
];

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

const pickImageWithMeta = (onPicked) => {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = ACCEPTED_IMAGE_EXTENSIONS;
  input.onchange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (
      !ACCEPTED_IMAGE_MIME_TYPES.includes(file.type) &&
      !/\.(jpg|jpeg|png|webp)$/i.test(file.name)
    ) {
      showErrorToast('Please select a valid .jpg, .jpeg, .png, or .webp image');
      return;
    }
    if (file.size > FILE_SIZES.IMAGE) {
      showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
      return;
    }
    const url = URL.createObjectURL(file);
    const img = new window.Image();
    img.onload = () => {
      onPicked(file, url, {
        width: String(img.naturalWidth || ''),
        height: String(img.naturalHeight || ''),
        type: file.type || '',
      });
    };
    img.onerror = () => {
      onPicked(file, url, { width: '', height: '', type: file.type || '' });
    };
    img.src = url;
  };
  input.click();
};

const getInitialSelectedSchemas = (item) => {
  if (Array.isArray(item.selectedSchemas) && item.selectedSchemas.length > 0) {
    return item.selectedSchemas;
  }
  return SEO_SCHEMA_OPTIONS.filter(
    (opt) =>
      typeof item[opt._id] === 'string' && item[opt._id].trim().length > 0,
  ).map((opt) => opt._id);
};

export default function SeoEditForm({ seoId, initialData, seoData }) {
  const router = useRouter();
  const item = initialData || seoData?.data || seoData || {};
  const resolvedId = seoId || item._id;

  const [targetOpen, setTargetOpen] = useState(false);
  const [ogPreview, setOgPreview] = useState(
    item.ogImage ? resolveFileUrl(item.ogImage) : '',
  );

  const updateMutation = useUpdateSeo();
  const isLoading = updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(SeoSchema),
    defaultValues: {
      title: item.title || '',
      type: item.type || 'static',
      fieldId: String(item.fieldId || ''),
      slug: item.slug || '',
      metaTitle: item.metaTitle || '',
      metaDescription: item.metaDescription || '',
      metaKeyword: item.metaKeyword || '',
      primaryKeyword: item.primaryKeyword || '',
      secondaryKeywords: Array.isArray(item.secondaryKeywords)
        ? item.secondaryKeywords.join(', ')
        : item.secondaryKeywords || '',
      canonicalUrl: item.canonicalUrl || '',
      sitemapInclusion: item.sitemapInclusion !== false,
      pageLanguage: item.pageLanguage || 'en',
      ogTitle: item.ogTitle || '',
      ogDescription: item.ogDescription || '',
      ogImage: item.ogImage || '',
      ogImageFile: null,
      ogImageAlt: item.ogImageAlt || '',
      ogImageWidth: item.ogImageWidth || '',
      ogImageHeight: item.ogImageHeight || '',
      ogImageType: item.ogImageType || '',
      ogType: item.ogType || 'website',
      ogUrl: item.ogUrl || '',
      ogSiteName: item.ogSiteName || '',
      twitterTitle: item.twitterTitle || '',
      twitterDescription: item.twitterDescription || '',
      twitterImage: item.twitterImage || '',
      twitterImageFile: null,
      twitterImageAlt: item.twitterImageAlt || '',
      twitterSiteHandle: item.twitterSiteHandle || '',
      twitterType: item.twitterType || 'summary_large_image',
      robot: item.robot || 'index, follow',
      selectedSchemas: getInitialSelectedSchemas(item),
      organizationSchema: item.organizationSchema || '',
      websiteSchema: item.websiteSchema || '',
      articleSchema: item.articleSchema || '',
      authorSchema: item.authorSchema || '',
      serviceSchema: item.serviceSchema || '',
      productSchema: item.productSchema || '',
      localBusinessSchema: item.localBusinessSchema || '',
      breadcrumbListSchema: item.breadcrumbListSchema || '',
      faqPageSchema: item.faqPageSchema || '',
      eventSchema: item.eventSchema || '',
      jobPostingSchema: item.jobPostingSchema || '',
      reviewSchema: item.reviewSchema || '',
      status: item.status !== false,
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, getValues } = form;
  const selectedType = watch('type');
  const selectedFieldId = watch('fieldId');
  const selectedSchemas = watch('selectedSchemas') || [];

  const { data: targets = [], isLoading: isTargetsLoading } =
    useGetSeoTargets(selectedType);
  const selectedTargetName =
    targets.find((t) => String(t._id) === String(selectedFieldId))?.name ||
    (String(item.fieldId) === String(selectedFieldId) ? item.fieldName : '') ||
    '';

  const handleImagePick = () => {
    pickImageWithMeta((file, url, meta) => {
      setOgPreview(url);
      setValue('ogImageFile', file, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue('ogImage', file.name, { shouldDirty: true });
      setValue('twitterImage', file.name, { shouldDirty: true });
      setValue('ogImageWidth', meta.width, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue('ogImageHeight', meta.height, {
        shouldDirty: true,
        shouldValidate: true,
      });
      setValue('ogImageType', meta.type, {
        shouldDirty: true,
        shouldValidate: true,
      });
    });
  };

  const handleImageRemove = () => {
    setOgPreview('');
    setValue('ogImageFile', null);
    setValue('ogImage', '');
    setValue('twitterImage', '');
    setValue('ogImageWidth', '');
    setValue('ogImageHeight', '');
    setValue('ogImageType', '');
  };

  const onSubmit = async (values) => {
    try {
      await updateMutation.mutateAsync({ id: resolvedId, values });
      router.push('/seos');
    } catch {
      /* toast handled in mutation */
    }
  };

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit, () =>
          showErrorToast('Please fix validation errors before submitting.'),
        )}
        className="space-y-6"
      >
        {/* ================= BASIC SEO DETAILS ================= */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 rounded-lg border bg-card p-6 shadow-sm space-y-4">
            <h3 className="text-base font-semibold">Basic SEO Details</h3>
            <div className="grid grid-cols-12 gap-4">
              {/* Row 1: Type (3) | Target Page (4) | Page Language (3) | Status (2) */}
              <div className="col-span-12 sm:col-span-6 md:col-span-3">
                <FormField
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        disabled={isLoading}
                        value={field.value}
                        onValueChange={(val) => {
                          field.onChange(val);
                          setValue('fieldId', '', { shouldValidate: true });
                          setValue('slug', '');
                          setValue('canonicalUrl', '');
                        }}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SEO_TYPES.map((t) => (
                            <SelectItem key={t.value} value={t.value}>
                              {t.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6 md:col-span-4">
                <FormField
                  control={control}
                  name="fieldId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Target{' '}
                        {selectedType === 'static'
                          ? 'Page'
                          : selectedType === 'blog'
                            ? 'Blog'
                            : selectedType === 'service'
                              ? 'Service'
                              : selectedType === 'casestudy'
                                ? 'Case Study'
                                : 'Team Member'}{' '}
                        <span className="text-red-500">*</span>
                      </FormLabel>
                      <Popover open={targetOpen} onOpenChange={setTargetOpen}>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              role="combobox"
                              disabled={isLoading || isTargetsLoading}
                              className={cn(
                                'w-full justify-between font-normal overflow-hidden',
                                !field.value && 'text-muted-foreground',
                              )}
                            >
                              <span className="truncate">
                                {isTargetsLoading
                                  ? 'Loading...'
                                  : selectedTargetName || 'Select item'}
                              </span>
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-[300px] p-0" align="start">
                          <Command>
                            <CommandInput
                              placeholder="Search..."
                              className="h-9"
                            />
                            <CommandList>
                              <ScrollArea>
                                <CommandEmpty className="py-6 text-center text-sm">
                                  No items found.
                                </CommandEmpty>
                                <CommandGroup>
                                  {targets.map((target) => (
                                    <CommandItem
                                      value={target.name}
                                      key={target._id}
                                      onSelect={() => {
                                        setValue(
                                          'fieldId',
                                          String(target._id),
                                          {
                                            shouldValidate: true,
                                            shouldDirty: true,
                                          },
                                        );
                                        setValue('slug', target.slug || '');
                                        setValue(
                                          'canonicalUrl',
                                          target.canonicalUrl || '',
                                        );
                                        setTargetOpen(false);
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4 text-primary',
                                          String(target._id) ===
                                            String(field.value)
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                        )}
                                      />
                                      <span className="truncate">
                                        {target.name}
                                      </span>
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

              <div className="col-span-12 sm:col-span-6 md:col-span-3">
                <FormField
                  control={control}
                  name="pageLanguage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Page Language</FormLabel>
                      <Select
                        disabled={isLoading}
                        value={field.value || 'en'}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select language" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PAGE_LANGUAGE_OPTIONS.map((lang) => (
                            <SelectItem key={lang.value} value={lang.value}>
                              {lang.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6 md:col-span-2">
                <FormField
                  control={control}
                  name="status"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Status</FormLabel>
                      <Select
                        disabled={isLoading}
                        value={field.value ? 'true' : 'false'}
                        onValueChange={(val) => field.onChange(val === 'true')}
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
              </div>

              {/* Row 2: Title (6) | Meta Title (6) */}
              <div className="col-span-12 md:col-span-6">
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
                          placeholder="Enter SEO title"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="metaTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Meta Title <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter meta title"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 3: Canonical URL (6) | Meta Robots (3) | Sitemap Inclusion (3) */}
              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="canonicalUrl"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Canonical URL</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://example.com/page"
                          noAutoCapitalize
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6 md:col-span-3">
                <FormField
                  control={control}
                  name="robot"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Robots</FormLabel>
                      <Select
                        disabled={isLoading}
                        value={field.value}
                        onValueChange={field.onChange}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select robot tag" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {ROBOT_OPTIONS.map((r) => (
                            <SelectItem key={r} value={r}>
                              {r}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6 md:col-span-3 flex items-end justify-center pb-1.5">
                <FormField
                  control={control}
                  name="sitemapInclusion"
                  render={({ field }) => (
                    <FormItem className="flex flex-col items-center gap-2 space-y-0">
                      <FormLabel className="cursor-pointer text-sm font-medium text-center">
                        Sitemap Inclusion
                      </FormLabel>
                      <FormControl>
                        <Switch
                          checked={field.value !== false}
                          onCheckedChange={field.onChange}
                          disabled={isLoading}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 4: Primary Keyword (6) | Secondary Keywords (6) */}
              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="primaryKeyword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Keyword</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Enter primary keyword"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="secondaryKeywords"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Secondary Keywords</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="keyword1, keyword2, keyword3"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Row 5: Meta Description | Meta Keywords */}
              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="metaDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Meta Description <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Enter meta description"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="metaKeyword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Keywords</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="keyword1, keyword2, keyword3"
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
          </div>

          {/* Full-width centered Image Card */}
          <div className="col-span-12 rounded-lg border bg-card p-6 shadow-sm flex flex-col items-center justify-center">
            <FormLabel className="mb-3 text-center">
              OG Image &amp; Twitter Image
            </FormLabel>
            <div className="relative">
              <div
                className={cn(
                  'flex h-28 w-28 items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
                  !ogPreview && !isLoading && 'cursor-pointer',
                )}
                onClick={ogPreview || isLoading ? undefined : handleImagePick}
              >
                {ogPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={ogPreview}
                    alt="OG Image & Twitter Image"
                    className="h-full w-full object-cover"
                    onLoad={(e) => {
                      const img = e.currentTarget;
                      if (!getValues('ogImageWidth') && img.naturalWidth) {
                        setValue('ogImageWidth', String(img.naturalWidth));
                      }
                      if (!getValues('ogImageHeight') && img.naturalHeight) {
                        setValue('ogImageHeight', String(img.naturalHeight));
                      }
                      if (!getValues('ogImageType')) {
                        const clean = String(ogPreview || '')
                          .split('?')[0]
                          .toLowerCase();
                        const extMap = {
                          jpg: 'image/jpeg',
                          jpeg: 'image/jpeg',
                          png: 'image/png',
                          webp: 'image/webp',
                          gif: 'image/gif',
                          svg: 'image/svg+xml',
                        };
                        const ext = clean.split('.').pop();
                        if (extMap[ext]) setValue('ogImageType', extMap[ext]);
                      }
                    }}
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
                onClick={ogPreview ? handleImageRemove : handleImagePick}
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

            {/* ================= OPEN GRAPH (6) & TWITTER (6) ================= */}
            <div className="w-full grid grid-cols-12 gap-6 mt-6 pt-6 border-t">
              {/* Open Graph (OG) Tags */}
              <div className="col-span-12 lg:col-span-6 space-y-4 border-b pb-6 lg:border-b-0 lg:pb-0 lg:border-r lg:pr-6">
                <h3 className="text-base font-semibold">
                  Open Graph (OG) Tags
                </h3>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12">
                    <FormField
                      control={control}
                      name="ogTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            OG Title <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter OG title"
                              disabled={isLoading}
                              {...field}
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
                      name="ogType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            OG Type <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select
                            disabled={isLoading}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {OG_TYPES.map((t) => (
                                <SelectItem key={t} value={t}>
                                  {t}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12 sm:col-span-6">
                    <FormField
                      control={control}
                      name="ogSiteName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG Site Name</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Site name"
                              disabled={isLoading}
                              {...field}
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
                      name="ogUrl"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG URL</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="https://example.com/page"
                              noAutoCapitalize
                              disabled={isLoading}
                              {...field}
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
                      name="ogImageAlt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG Image Alt</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter OG image alt text"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12 sm:col-span-4">
                    <FormField
                      control={control}
                      name="ogImageWidth"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG Image Width</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto"
                              readOnly
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12 sm:col-span-4">
                    <FormField
                      control={control}
                      name="ogImageHeight"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG Image Height</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto"
                              readOnly
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12 sm:col-span-4">
                    <FormField
                      control={control}
                      name="ogImageType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>OG Image Type</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Auto"
                              readOnly
                              noAutoCapitalize
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12">
                    <FormField
                      control={control}
                      name="ogDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            OG Description{' '}
                            <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="Enter OG description"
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
              </div>

              {/* Twitter Card Tags */}
              <div className="col-span-12 lg:col-span-6 space-y-4">
                <h3 className="text-base font-semibold">Twitter Card Tags</h3>
                <div className="grid grid-cols-12 gap-4">
                  <div className="col-span-12">
                    <FormField
                      control={control}
                      name="twitterTitle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Twitter Title{' '}
                            <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Twitter title"
                              disabled={isLoading}
                              {...field}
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
                      name="twitterType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Twitter Card Type{' '}
                            <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select
                            disabled={isLoading}
                            value={field.value}
                            onValueChange={field.onChange}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {TWITTER_TYPES.map((t) => (
                                <SelectItem key={t} value={t}>
                                  {t}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12 sm:col-span-6">
                    <FormField
                      control={control}
                      name="twitterSiteHandle"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Twitter Site Handle</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="@yourhandle"
                              noAutoCapitalize
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12">
                    <FormField
                      control={control}
                      name="twitterImageAlt"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Twitter Image Alt</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Twitter image alt text"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <div className="col-span-12">
                    <FormField
                      control={control}
                      name="twitterDescription"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Twitter Description{' '}
                            <span className="text-red-500">*</span>
                          </FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="Enter Twitter description"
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
              </div>
            </div>
          </div>
        </div>

        {/* ================= SCHEMA MARKUP ================= */}
        <div className="rounded-lg border bg-card p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h3 className="text-base font-semibold">Schema Markup</h3>
              <a
                href="https://www.hyplap.com/SEOSchemaGenerator.html"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 mt-1 text-sm font-medium text-muted-foreground hover:text-primary transition-colors cursor-pointer no-underline"
              >
                Click here to generate the schema
                <span aria-hidden="true">←</span>
              </a>
            </div>
            <div className="w-full sm:w-[320px]">
              <MultiSelectCombobox
                options={SEO_SCHEMA_OPTIONS}
                value={selectedSchemas}
                onChange={(next) =>
                  setValue('selectedSchemas', next, { shouldDirty: true })
                }
                getLabel={(item) => item.label}
                placeholder="Select Schemas"
                searchPlaceholder="Search Schemas..."
                emptyText="No schema found."
                disabled={isLoading}
              />
            </div>
          </div>

          {selectedSchemas.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
              {selectedSchemas.map((schemaKey) => {
                const meta = SEO_SCHEMA_OPTIONS.find(
                  (opt) => opt._id === schemaKey,
                );
                if (!meta) return null;
                return (
                  <FormField
                    key={schemaKey}
                    control={control}
                    name={schemaKey}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{meta.label} Schema</FormLabel>
                        <FormControl>
                          <Textarea
                            rows={6}
                            placeholder={meta.placeholder}
                            disabled={isLoading}
                            {...field}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                );
              })}
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t pt-4">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/seos')}
            disabled={isLoading}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isLoading}>
            {isLoading && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
            {isLoading ? 'Updating...' : 'Update'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
