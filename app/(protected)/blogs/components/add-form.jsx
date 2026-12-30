'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { addBlog, fetchBlogForAdd } from '@/data/blog-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  ChevronDown,
  ImageIcon,
  Pencil,
  Plus,
  PlusCircle,
  Trash,
  X,
} from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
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
  CommandSeparator,
} from '@/components/ui/command';
import { Dialog, DialogContent, DialogHeader } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { BlogAddSchema } from '../schema/blogSchema';
import { usePermission } from '@/hooks/use-permission';

const BlogAddForm = () => {
  const [currentTab, setCurrentTab] = useState('general');
  const [categoryOpen, setCategoryOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [coverPreview, setCoverPreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState(null);
  const [dropdownData, setDropdownData] = useState({ blogcategories: [] });
  const [imagePreviews, setImagePreviews] = useState([]);

  const router = useRouter();
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(BlogAddSchema),
    mode: 'onChange',
    defaultValues: {
      title: '',
      subtitle: '',
      author: '',
      tags: [],
      blogCategory: '',
      status: true,
      description1: '',
      description2: '',
      coverImage: null,
      bannerImage: null,
      blogMedia: [],
    },
  });

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-other-blogs');

  const {
    fields: tagFields,
    append: appendTag,
    remove: removeTag,
  } = useFieldArray({
    control,
    name: 'tags',
  });

  const {
    fields: mediaFields,
    append: appendMedia,
    remove: removeMedia,
  } = useFieldArray({
    control,
    name: 'blogMedia',
  });

  const coverImageRef = useRef(null);
  const bannerImageRef = useRef(null);
  const fileInputs = useRef([]);

  // Fetch dropdown data + refetch on window focus
  const fetchDropdownData = async () => {
    try {
      const response = await fetchBlogForAdd();
      setDropdownData(response.data);
    } catch (error) {
      console.error('Error fetching dropdown data:', error);
    }
  };

  useEffect(() => {
    fetchDropdownData();

    const handleFocus = async () => {
      await fetchDropdownData();
      queryClient.invalidateQueries({ queryKey: ['blogcategories'] });
    };

    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [queryClient]);

  // Validate selected category when dropdown updates
  useEffect(() => {
    const selectedCategory = watch('blogCategory');
    if (dropdownData.blogcategories.length > 0 && selectedCategory) {
      const isValid = dropdownData.blogcategories.some(
        (cat) => cat._id === selectedCategory,
      );
      if (!isValid) {
        setValue('blogCategory', '', {
          shouldValidate: true,
          shouldTouch: true,
          shouldDirty: true,
        });
        trigger('blogCategory');
        toast.custom(
          () => (
            <Alert variant="mono" icon="destructive">
              <AlertIcon>
                <RiErrorWarningFill />
              </AlertIcon>
              <AlertTitle>
                Selected blog category was removed or deactivated. Please select
                a new one.
              </AlertTitle>
            </Alert>
          ),
          { position: TOASTER_POSITION, duration: 3000 },
        );
      }
    }
  }, [dropdownData.blogcategories, watch, setValue, trigger]);

  // File change handlers
  const handleCoverImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setCoverPreview(null);
      setValue('coverImage', null);
      return;
    }

    if (file.size > FILE_SIZES.IMAGE) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>Cover Image {FILE_MESSAGES.IMAGE}.</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      setValue('coverImage', null);
      setCoverPreview(null);
      if (coverImageRef.current) coverImageRef.current.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    setCoverPreview(url);
    setValue('coverImage', file);
  };

  const handleBannerImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setBannerPreview(null);
      setValue('bannerImage', null);
      return;
    }

    if (file.size > FILE_SIZES.IMAGE) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>Banner Image {FILE_MESSAGES.IMAGE}.</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      setValue('bannerImage', null);
      setBannerPreview(null);
      if (bannerImageRef.current) bannerImageRef.current.value = '';
      return;
    }

    const url = URL.createObjectURL(file);
    setBannerPreview(url);
    setValue('bannerImage', file);
  };

  const handleAddNewBlogCategory = () => {
    window.open('/blog-category', '_blank');
    setTimeout(
      () => queryClient.invalidateQueries({ queryKey: ['blogcategories'] }),
      300,
    );
  };

  const handleNextGeneral = async () => {
    const isValid = await trigger([
      'title',
      'subtitle',
      'author',
      'blogCategory',
      'description1',
    ]);
    if (isValid) {
      setCurrentTab('media');
    } else {
      toast.custom(
        () => (
          <Alert variant="mono" icon="info" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              Please fill out all required fields and fix any errors before
              proceeding.
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    }
  };

  const handlePrevTab = () => setCurrentTab('general');
  const handleCancel = () => router.push('/blogs');

  const handleAddGallery = () => {
    appendMedia({
      type: 'image',
      image: null,
      sequence: mediaFields.length + 1,
      videoUrl: '',
    });
    setImagePreviews((prev) => [...prev, null]);
  };

  const handleImageChange = (e, index) => {
    const file = e.target.files?.[0];
    const type = watch(`blogMedia.${index}.type`);
    const isVideo = type === 'video';
    const maxSize = isVideo ? FILE_SIZES.VIDEO : FILE_SIZES.IMAGE;
    const displayMsg = isVideo ? FILE_MESSAGES.VIDEO : FILE_MESSAGES.IMAGE;

    if (file && file.size > maxSize) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              {isVideo ? 'Thumbnail' : 'Image'} {displayMsg}.
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      setValue(`blogMedia.${index}.image`, null);
      setImagePreviews((prev) => {
        const updated = [...prev];
        updated[index] = null;
        return updated;
      });
      if (fileInputs.current[index]) fileInputs.current[index].value = '';
      return;
    }

    if (file) {
      const url = URL.createObjectURL(file);
      setImagePreviews((prev) => {
        const updated = [...prev];
        updated[index] = { url, type: file.type };
        return updated;
      });
      setValue(`blogMedia.${index}.image`, file);
    } else {
      setImagePreviews((prev) => {
        const updated = [...prev];
        updated[index] = null;
        return updated;
      });
      setValue(`blogMedia.${index}.image`, null);
    }
    trigger(`blogMedia.${index}`);
  };

  const openMediaModal = (url) => {
    setSelectedMedia({ url });
    setIsModalOpen(true);
  };

  const closeMediaModal = () => {
    setSelectedMedia(null);
    setIsModalOpen(false);
  };

  const onSubmit = async (data) => {
    try {
      const blogData = {
        title: data.title,
        subtitle: data.subtitle,
        author: data.author,
        blogCategory: data.blogCategory,
        description1: data.description1,
        description2: data.description2 || '',
        status: data.status,
        tags: data.tags.filter((tag) => tag),
        bannerImage: data.bannerImage instanceof File ? data.bannerImage : null,
        coverImage: data.coverImage instanceof File ? data.coverImage : null,
        blogMedia: data.blogMedia.map((media) => ({
          type: media.type || 'image',
          sequence: media.sequence,
          videoUrl: media.videoUrl || '',
          image: media.image instanceof File ? media.image : null,
        })),
      };

      await addBlog(blogData);
      router.push('/blogs');
    } catch (error) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive" close={false}>
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>Error adding blog: {error.message}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    }
  };

  const statusOptions = [
    { label: 'Active', value: true },
    { label: 'Inactive', value: false },
  ];

  const mediaTypeOptions = [
    { label: 'Image', value: 'image' },
    { label: 'Video', value: 'video' },
  ];

  const preventNegativeInput = (e) => {
    if (e.key === '-' || e.key === 'e') e.preventDefault();
  };

  const MAX_TAG_FIELDS = 10;

  return (
    <form
      id="blog-form"
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      encType="multipart/form-data"
    >
      <Tabs value={currentTab} onValueChange={setCurrentTab}>
        <TabsList variant="line" size="lg">
          <TabsTrigger value="general" disabled>
            General Details
          </TabsTrigger>
          <TabsTrigger value="media" disabled>
            Media
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="p-4">
          <div className="grid grid-cols-12 gap-4">
            {/* Cover Image */}
            <div className="col-span-6 rounded-lg border shadow-sm p-4">
              <h3 className="text-md font-medium mb-3">Cover Image</h3>

              <div className="flex flex-col items-center space-y-2">
                <div className="relative">
                  <div
                    className="h-30 w-30 cursor-pointer rounded-lg overflow-hidden border bg-gray-100 dark:bg-gray-800 flex items-center justify-center"
                    onClick={() =>
                      !coverPreview && coverImageRef.current?.click()
                    }
                  >
                    {coverPreview ? (
                      <img
                        src={coverPreview}
                        alt="Cover"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                    onClick={() => {
                      if (coverPreview) {
                        setValue('coverImage', null);
                        setCoverPreview((prev) =>
                          prev ? URL.revokeObjectURL(prev) : null,
                        );
                        if (coverImageRef.current)
                          coverImageRef.current.value = '';
                      } else {
                        coverImageRef.current?.click();
                      }
                    }}
                  >
                    {coverPreview ? (
                      <X className="h-3 w-3" />
                    ) : (
                      <Pencil className="h-3 w-3" />
                    )}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Click to {coverPreview ? 'remove' : 'upload'} cover image
                </p>
              </div>

              <Input
                type="file"
                accept="image/*"
                hidden
                onChange={handleCoverImageChange}
                ref={(e) => {
                  register('coverImage').ref(e);
                  coverImageRef.current = e;
                }}
              />

              {errors.coverImage && (
                <p className="text-sm text-red-500 text-center">
                  {errors.coverImage.message}
                </p>
              )}
            </div>

            {/* Banner Image */}
            <div className="col-span-6 rounded-lg border shadow-sm p-4">
              <h3 className="text-md font-medium mb-3">Banner Image</h3>

              <div className="flex flex-col items-center space-y-2">
                <div className="relative">
                  <div
                    className="h-32 w-56 cursor-pointer rounded-lg overflow-hidden border bg-gray-100 dark:bg-gray-800 flex items-center justify-center"
                    onClick={() =>
                      !bannerPreview && bannerImageRef.current?.click()
                    }
                  >
                    {bannerPreview ? (
                      <img
                        src={bannerPreview}
                        alt="Banner"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                    onClick={() => {
                      if (bannerPreview) {
                        setValue('bannerImage', null);
                        setBannerPreview((prev) =>
                          prev ? URL.revokeObjectURL(prev) : null,
                        );
                        if (bannerImageRef.current)
                          bannerImageRef.current.value = '';
                      } else {
                        bannerImageRef.current?.click();
                      }
                    }}
                  >
                    {bannerPreview ? (
                      <X className="h-3 w-3" />
                    ) : (
                      <Pencil className="h-3 w-3" />
                    )}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Click to {bannerPreview ? 'remove' : 'upload'} banner image
                </p>
              </div>

              <Input
                type="file"
                accept="image/*"
                hidden
                onChange={handleBannerImageChange}
                ref={(e) => {
                  register('bannerImage').ref(e);
                  bannerImageRef.current = e;
                }}
              />

              {errors.bannerImage && (
                <p className="text-sm text-red-500 text-center">
                  {errors.bannerImage.message}
                </p>
              )}
            </div>

            {/* Form Fields */}
            <div className="col-span-12 rounded-lg border shadow-sm p-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-2">
                  <Label required htmlFor="title">
                    Title
                  </Label>
                  <Input
                    id="title"
                    type="text"
                    {...register('title')}
                    placeholder="Enter Title"
                  />
                  {errors.title && (
                    <p className="text-sm text-red-500">
                      {errors.title.message}
                    </p>
                  )}
                </div>
                <div className="flex flex-col gap-2">
                  <Label required htmlFor="subtitle">
                    Subtitle
                  </Label>
                  <Input
                    id="subtitle"
                    type="text"
                    {...register('subtitle')}
                    placeholder="Enter Subtitle"
                  />
                  {errors.subtitle && (
                    <p className="text-sm text-red-500">
                      {errors.subtitle.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mt-4">
                <div className="flex flex-col gap-2">
                  <Label required htmlFor="blogCategory">
                    Blog Category
                  </Label>
                  <Controller
                    name="blogCategory"
                    control={control}
                    render={({ field }) => (
                      <Popover
                        open={categoryOpen}
                        onOpenChange={setCategoryOpen}
                      >
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              'w-full justify-between',
                              !field.value && 'text-muted-foreground',
                            )}
                          >
                            {field.value
                              ? dropdownData.blogcategories.find(
                                (opt) => opt._id === field.value,
                              )?.name
                              : 'Select Blog Category'}
                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[500px] p-0">
                          <Command>
                            <CommandInput placeholder="Search Categories..." />
                            <CommandEmpty>No Category Found.</CommandEmpty>
                            <CommandList>
                              <CommandGroup>
                                <CommandItem
                                  onSelect={handleAddNewBlogCategory}
                                  className="text-primary cursor-pointer"
                                >
                                  <PlusCircle className="mr-2 h-4 w-4" />
                                  Add New
                                </CommandItem>
                                <CommandSeparator />
                                {dropdownData.blogcategories.map((opt) => (
                                  <CommandItem
                                    key={opt._id}
                                    value={opt.name}
                                    onSelect={() => {
                                      field.onChange(opt._id);
                                      setCategoryOpen(false);
                                      trigger('blogCategory');
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        'mr-2 h-4 w-4 text-primary',
                                        opt._id === field.value
                                          ? 'opacity-100'
                                          : 'opacity-0',
                                      )}
                                    />
                                    {opt.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                  {errors.blogCategory && (
                    <p className="text-sm text-red-500">
                      {errors.blogCategory.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label required htmlFor="author">
                    Author
                  </Label>
                  <Input
                    id="author"
                    type="text"
                    {...register('author')}
                    placeholder="Enter Author Name"
                    maxLength={10}
                  />
                  {errors.author && (
                    <p className="text-sm text-red-500">
                      {errors.author.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-2">
                  <Label htmlFor="status">Status</Label>
                  <Controller
                    name="status"
                    control={control}
                    render={({ field }) => (
                      <Popover open={statusOpen} onOpenChange={setStatusOpen}>
                        <PopoverTrigger asChild>
                          <Button
                            variant="outline"
                            role="combobox"
                            className={cn(
                              'w-full justify-between',
                              field.value === undefined &&
                              'text-muted-foreground',
                            )}
                          >
                            {field.value !== undefined
                              ? statusOptions.find(
                                (opt) => opt.value === field.value,
                              )?.label
                              : 'Select status'}
                            <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-[500px] p-0">
                          <Command>
                            <CommandList>
                              <CommandGroup>
                                {statusOptions.map((opt) => (
                                  <CommandItem
                                    key={String(opt.value)}
                                    value={opt.label}
                                    onSelect={() => {
                                      field.onChange(opt.value);
                                      setStatusOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        'mr-2 h-4 w-4 text-primary',
                                        opt.value === field.value
                                          ? 'opacity-100'
                                          : 'opacity-0',
                                      )}
                                    />
                                    {opt.label}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                    )}
                  />
                </div>
              </div>

              {/* Tags */}
              <div className="flex flex-col gap-2 mt-4">
                <Label htmlFor="tags">Tags</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  {tagFields.map((field, index) => (
                    <div key={field.id} className="flex items-center gap-2">
                      <Input
                        type="text"
                        {...register(`tags.${index}`)}
                        placeholder="Enter Tag"
                        className="w-full"
                      />
                      {tagFields.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => removeTag(index)}
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      )}
                      {errors.tags?.[index] && (
                        <p className="text-sm text-red-500 mt-1">
                          {errors.tags[index].message}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  className="mt-3 w-fit"
                  onClick={() => {
                    if (tagFields.length >= MAX_TAG_FIELDS) {
                      toast.custom(
                        () => (
                          <Alert variant="mono" icon="info" close={false}>
                            <AlertIcon>
                              <RiErrorWarningFill />
                            </AlertIcon>
                            <AlertTitle>
                              Maximum of {MAX_TAG_FIELDS} tags allowed.
                            </AlertTitle>
                          </Alert>
                        ),
                        { position: TOASTER_POSITION },
                      );
                      return;
                    }
                    appendTag('');
                  }}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Tag
                </Button>
              </div>
            </div>

            {/* Descriptions */}
            <div className="col-span-6">
              <Label required htmlFor="description1">
                Description 1
              </Label>
              <Textarea
                id="description1"
                {...register('description1')}
                placeholder="Enter Description"
                rows={4}
              />
              {errors.description1 && (
                <p className="text-sm text-red-500">
                  {errors.description1.message}
                </p>
              )}
            </div>
            <div className="col-span-6">
              <Label htmlFor="description2">Description 2</Label>
              <Textarea
                id="description2"
                {...register('description2')}
                placeholder="Enter Description"
                rows={4}
              />
              {errors.description2 && (
                <p className="text-sm text-red-500">
                  {errors.description2.message}
                </p>
              )}
            </div>
          </div>

          <div className="sticky bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end">
            <Button type="button" onClick={handleNextGeneral}>
              Next
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="media" className="p-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div className="border p-4 rounded-md shadow-sm col-span-2">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-md font-medium">Media</h3>
                <Button
                  type="button"
                  variant="primary"
                  onClick={handleAddGallery}
                  disabled={isSubmitting}
                >
                  <Plus className="mr-2 h-4 w-4" /> Add Media
                </Button>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {mediaFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="relative flex flex-col gap-2 p-2 border rounded-md"
                  >
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      className="absolute right-1 top-1 h-7 w-7 rounded-full bg-red-100 hover:bg-red-200 z-10"
                      onClick={() => {
                        removeMedia(index);
                        setImagePreviews((prev) =>
                          prev.filter((_, i) => i !== index),
                        );
                        const updated = [...mediaFields];
                        updated.splice(index, 1);
                        updated.forEach((item, i) =>
                          setValue(`blogMedia.${i}.sequence`, i + 1),
                        );
                      }}
                    >
                      <Trash className="h-4 w-4 text-red-600" />
                    </Button>

                    <div className="flex flex-col gap-2">
                      <Label>Type</Label>
                      <Controller
                        name={`blogMedia.${index}.type`}
                        control={control}
                        render={({ field }) => (
                          <Select
                            value={field.value}
                            onValueChange={(value) => {
                              field.onChange(value);
                              if (value === 'image')
                                setValue(`blogMedia.${index}.videoUrl`, '');
                              trigger(`blogMedia.${index}`);
                            }}
                          >
                            <SelectTrigger>
                              <SelectValue placeholder="Select Type" />
                            </SelectTrigger>
                            <SelectContent>
                              {mediaTypeOptions.map((opt) => (
                                <SelectItem key={opt.value} value={opt.value}>
                                  {opt.label}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      />
                    </div>

                    <div className="relative flex h-28 w-full items-center justify-center overflow-hidden rounded-md border-2 border-dashed bg-gray-100 dark:bg-gray-800 cursor-pointer">
                      {imagePreviews[index] ? (
                        <>
                          <img
                            src={imagePreviews[index].url}
                            alt={`Preview ${index + 1}`}
                            className="h-full w-full object-cover"
                            onClick={() =>
                              openMediaModal(imagePreviews[index].url)
                            }
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            type="button"
                            className="absolute left-1 top-1 h-6 w-6 rounded-full"
                            onClick={(e) => {
                              e.stopPropagation();
                              setValue(`blogMedia.${index}.image`, null);
                              setImagePreviews((prev) => {
                                const updated = [...prev];
                                updated[index] = null;
                                return updated;
                              });
                              if (fileInputs.current[index])
                                fileInputs.current[index].value = '';
                            }}
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </>
                      ) : (
                        <div className="text-center text-gray-400">
                          <ImageIcon className="mx-auto h-10 w-10" />
                          <p className="text-xs">
                            {watch(`blogMedia.${index}.type`) === 'video'
                              ? `Thumbnail ${index + 1}`
                              : `Image ${index + 1}`}
                          </p>
                        </div>
                      )}
                    </div>

                    <Input
                      type="file"
                      accept={
                        watch(`blogMedia.${index}.type`) === 'video'
                          ? 'image/*'
                          : 'image/*'
                      }
                      onChange={(e) => handleImageChange(e, index)}
                      ref={(el) => (fileInputs.current[index] = el)}
                      className="text-sm"
                      disabled={isSubmitting}
                    />

                    {watch(`blogMedia.${index}.type`) === 'video' && (
                      <div className="flex flex-col gap-2">
                        <Label>Video URL</Label>
                        <Input
                          type="text"
                          {...register(`blogMedia.${index}.videoUrl`)}
                          placeholder="Enter Video URL"
                          disabled={isSubmitting}
                        />
                      </div>
                    )}

                    <div className="flex flex-col gap-2">
                      <Label>Sequence</Label>
                      <Input
                        type="number"
                        onKeyDown={preventNegativeInput}
                        {...register(`blogMedia.${index}.sequence`, {
                          valueAsNumber: true,
                        })}
                        placeholder="Enter Sequence"
                        min={1}
                        disabled={isSubmitting}
                      />
                      {errors.blogMedia?.[index]?.image && (
                        <p className="text-sm text-red-500">
                          {errors.blogMedia[index].image.message}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end gap-4">
            <Button
              type="button"
              onClick={handlePrevTab}
              disabled={isSubmitting}
            >
              Previous
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            {canAdd && (
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? 'Adding...' : 'Add'}
              </Button>
            )}

          </div>
        </TabsContent>
      </Tabs>

      <Dialog open={isModalOpen} onOpenChange={closeMediaModal}>
        <DialogContent className="sm:max-w-[80vw] max-h-[80vh] overflow-auto">
          <DialogHeader />
          {selectedMedia && (
            <img
              src={selectedMedia.url}
              alt="Preview"
              className="w-full h-auto max-h-[60vh] object-contain"
            />
          )}
        </DialogContent>
      </Dialog>
    </form>
  );
};

export default BlogAddForm;
