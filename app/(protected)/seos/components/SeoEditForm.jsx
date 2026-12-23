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
import { Textarea } from '@/components/ui/textarea';
import { SeoSchema } from '../schema/seoSchema';

const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const SEO_TYPES = [
  { value: 'static', label: 'Static (SEO Pages)' },
  { value: 'blog', label: 'Blog' },
  { value: 'service', label: 'Service' },
];

const OG_TYPES = ['website', 'article', 'product', 'profile'];
const TWITTER_TYPES = ['summary_large_image', 'summary', 'app', 'player'];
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

const pickImage = (onPicked) => {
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
    onPicked(file, URL.createObjectURL(file));
  };
  input.click();
};

function PencilImageUpload({
  label,
  required,
  src,
  disabled,
  onUpload,
  onRemove,
}) {
  const hasImage = Boolean(src);
  return (
    <div className="space-y-1.5">
      <FormLabel>
        {label} {required ? <span className="text-red-500">*</span> : null}
      </FormLabel>
      <div className="relative w-full">
        <div
          className={cn(
            'flex h-32 w-full items-center justify-center overflow-hidden rounded-lg border bg-gray-100',
            !hasImage && !disabled && 'cursor-pointer',
          )}
          onClick={hasImage || disabled ? undefined : onUpload}
        >
          {hasImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={src} alt={label} className="h-full w-full object-cover" />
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
        >
          {hasImage ? (
            <X className="h-3 w-3" />
          ) : (
            <Pencil className="h-3 w-3" />
          )}
        </Button>
      </div>
    </div>
  );
}

export default function SeoEditForm({ seoData }) {
  const router = useRouter();
  const item = seoData?.data || seoData || {};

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
      metaTitle: item.metaTitle || '',
      metaDescription: item.metaDescription || '',
      metaKeyword: item.metaKeyword || '',
      ogTitle: item.ogTitle || '',
      ogDescription: item.ogDescription || '',
      ogImage: item.ogImage || '',
      ogImageFile: null,
      ogType: item.ogType || 'website',
      ogSiteName: item.ogSiteName || '',
      twitterTitle: item.twitterTitle || '',
      twitterDescription: item.twitterDescription || '',
      twitterImage: item.twitterImage || '',
      twitterImageFile: null,
      twitterType: item.twitterType || 'summary_large_image',
      robot: item.robot || 'index, follow',
      articleSchema: item.articleSchema || '',
      authorSchema: item.authorSchema || '',
      status: item.status !== false,
    },
    mode: 'onChange',
  });

  const { control, watch, setValue } = form;
  const selectedType = watch('type');
  const selectedFieldId = watch('fieldId');

  const { data: targets = [], isLoading: isTargetsLoading } =
    useGetSeoTargets(selectedType);
  const selectedTargetName =
    targets.find((t) => String(t._id) === String(selectedFieldId))?.name ||
    (String(item.fieldId) === String(selectedFieldId) ? item.fieldName : '') ||
    '';

  const onSubmit = async (values) => {
    try {
      await updateMutation.mutateAsync({ id: item._id, values });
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
        {/* ================= BASIC (12) & IMAGE (12) ================= */}
        <div className="grid grid-cols-12 gap-6">
          <div className="col-span-12 rounded-lg border bg-card p-6 shadow-sm space-y-4">
            <h3 className="text-base font-semibold">Basic SEO Details</h3>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 md:col-span-4">
                <FormField
                  control={control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter SEO title"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-6 md:col-span-4">
                <FormField
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type</FormLabel>
                      <Select
                        disabled={isLoading}
                        value={field.value}
                        onValueChange={(val) => {
                          field.onChange(val);
                          setValue('fieldId', '');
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
                            : 'Service'}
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
                                'w-full justify-between font-normal',
                                !field.value && 'text-muted-foreground',
                              )}
                            >
                              {isTargetsLoading
                                ? 'Loading...'
                                : selectedTargetName || 'Select item'}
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
                                        setValue('fieldId', String(target._id));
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
                                      {target.name}
                                    </CommandItem>
                                  ))}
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

              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="metaTitle"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Title</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter meta title"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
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
                      <FormLabel>Robot</FormLabel>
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

              <div className="col-span-12 sm:col-span-6 md:col-span-3">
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

              <div className="col-span-12 md:col-span-6">
                <FormField
                  control={control}
                  name="metaDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Meta Description</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="Enter meta description"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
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
                      <FormLabel>Meta Keyword</FormLabel>
                      <FormControl>
                        <Textarea
                          rows={3}
                          placeholder="keyword1, keyword2, keyword3"
                          disabled={isLoading}
                          {...field}
                        />
                      </FormControl>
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
                onClick={
                  ogPreview || isLoading
                    ? undefined
                    : () =>
                        pickImage((file, url) => {
                          setOgPreview(url);
                          setValue('ogImageFile', file);
                          setValue('ogImage', file.name);
                          setValue('twitterImage', file.name);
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
                        setValue('ogImageFile', null);
                        setValue('ogImage', '');
                        setValue('twitterImage', '');
                      }
                    : () =>
                        pickImage((file, url) => {
                          setOgPreview(url);
                          setValue('ogImageFile', file);
                          setValue('ogImage', file.name);
                          setValue('twitterImage', file.name);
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
                          <FormLabel>OG Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter OG title"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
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
                          <FormLabel>OG Type</FormLabel>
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
                          <FormLabel>OG Description</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="Enter OG description"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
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
                          <FormLabel>Twitter Title</FormLabel>
                          <FormControl>
                            <Input
                              placeholder="Enter Twitter title"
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
                      name="twitterType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Twitter Type</FormLabel>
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
                          <FormLabel>Twitter Description</FormLabel>
                          <FormControl>
                            <Textarea
                              rows={3}
                              placeholder="Enter Twitter description"
                              disabled={isLoading}
                              {...field}
                            />
                          </FormControl>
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
          <h3 className="text-base font-semibold">Schema Markup</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={control}
              name="articleSchema"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Article Schema</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Paste Article JSON-LD schema..."
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={control}
              name="authorSchema"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Author Schema</FormLabel>
                  <FormControl>
                    <Textarea
                      rows={4}
                      placeholder="Paste Author JSON-LD schema..."
                      disabled={isLoading}
                      {...field}
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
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
