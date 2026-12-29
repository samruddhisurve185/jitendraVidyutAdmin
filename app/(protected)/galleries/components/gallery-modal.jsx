'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateGallery,
  useGetGalleryCategories,
  useUpdateGallery,
} from '@/data/gallery-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { useQueryClient } from '@tanstack/react-query';
import {
  Check,
  ChevronDown,
  Image as ImageIcon,
  PlusCircle,
  Trash,
} from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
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
import { Spinner } from '@/components/ui/spinners';
import { GallerySchema, MAX_GALLERY_IMAGES } from '../schemas/gallerySchema';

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
      <Alert variant="mono" icon="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION },
  );
};

const readFileAsDataUrl = (file) =>
  new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.readAsDataURL(file);
  });

const GalleryFormModal = ({
  open,
  onClose,
  gallery,
  mode = 'add',
  resetFilters,
}) => {
  const isEditMode = mode === 'edit';
  const [imagePreviews, setImagePreviews] = useState({});
  const [categoryOpen, setCategoryOpen] = useState(false);

  const createGalleryMutation = useCreateGallery();
  const updateGalleryMutation = useUpdateGallery();
  const {
    data: categoriesData,
    isLoading: isCategoriesLoading,
    refetch: refetchGalleryCategoriesQuery,
  } = useGetGalleryCategories({});

  const useRefetchGalleryCategories = () => {
    const queryClient = useQueryClient();

    return () => {
      queryClient.invalidateQueries({ queryKey: ['gallerycategories'] });
    };
  };

  const refetchGalleryCategories = useRefetchGalleryCategories();

  const galleryCategories = Array.isArray(categoriesData)
    ? categoriesData
    : categoriesData?.galleryCategories || [];

  const isLoading =
    createGalleryMutation.isPending || updateGalleryMutation.isPending;

  const { permissions } = usePermission();
  const canAdd = permissions.includes('add-websitemanagement-galleries');
  const canUpdate = permissions.includes('update-websitemanagement-galleries');
  const canAddCategory = permissions.includes(
    'add-websitemanagement-gallerycategories',
  );

  const form = useForm({
    resolver: zodResolver(GallerySchema),
    defaultValues: {
      galleryCategoryId: '',
      images: [],
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'images',
  });

  const images = watch('images') || [];

  const visibleFieldIndexes = fields
    .map((_, index) => index)
    .filter((index) => !images[index]?.removed);

  useEffect(() => {
    if (!open) return;

    refetchGalleryCategoriesQuery();

    if (isEditMode && gallery) {
      const initialPreviews = {};
      const existingImages = Array.isArray(gallery.images)
        ? gallery.images
        : [];
      const categoryName = gallery.galleryCategoryId?.name || '';
      const defaultAlt = createImageAlt(categoryName);

      const mappedImages = existingImages.map((item) => {
        const itemId = item._id ? String(item._id) : null;
        if (item.image && itemId) {
          initialPreviews[itemId] = resolveFileUrl(item.image);
        }
        const rowAlt = item.imageAlt || '';
        return {
          isExisting: true,
          id: itemId,
          image: item.image || null,
          imageAlt: rowAlt || defaultAlt,
          altEdited: Boolean(rowAlt.trim() && rowAlt.trim() !== defaultAlt),
          file: null,
          removed: false,
        };
      });

      const categoryId =
        gallery.galleryCategoryId?._id || gallery.galleryCategoryId || '';

      setImagePreviews(initialPreviews);
      form.reset({
        galleryCategoryId: String(categoryId),
        images: mappedImages,
      });
    } else {
      setImagePreviews({});
      form.reset({
        galleryCategoryId: '',
        images: [],
      });
    }

    form.clearErrors();
  }, [open, gallery, isEditMode, form, refetchGalleryCategoriesQuery]);

  // Refetch gallery categories when window regains focus while modal is open
  useEffect(() => {
    if (!open) return;
    const handleFocus = () => {
      refetchGalleryCategories();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [open, refetchGalleryCategories]);

  // Reset galleryCategoryId if the selected category was removed
  useEffect(() => {
    if (!open || isCategoriesLoading) return;
    const selectedCategoryId = form.watch('galleryCategoryId');
    if (
      selectedCategoryId &&
      galleryCategories.length > 0 &&
      !galleryCategories.find(
        (cat) => String(cat._id) === String(selectedCategoryId),
      )
    ) {
      form.setValue('galleryCategoryId', '', {
        shouldValidate: true,
        shouldDirty: true,
      });
    }
  }, [open, isCategoriesLoading, galleryCategories, form]);

  const handleMultiImageSelect = () => {
    const remainingSlots = MAX_GALLERY_IMAGES - visibleFieldIndexes.length;
    if (remainingSlots <= 0) {
      showErrorToast(
        `Maximum ${MAX_GALLERY_IMAGES} images are allowed at a time.`,
      );
      return;
    }

    const input = window.document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPTED_IMAGE_EXTENSIONS;
    input.multiple = true;
    input.onchange = async (e) => {
      const selectedFiles = Array.from(e.target.files || []);
      if (selectedFiles.length === 0) return;

      let validFiles = [];
      for (const file of selectedFiles) {
        if (!isAcceptedImage(file)) {
          showErrorToast(
            `${file.name}: Only .jpg, .jpeg, .png, .webp images are allowed`,
          );
          continue;
        }
        if (file.size > FILE_SIZES.IMAGE) {
          showErrorToast(`${file.name}: Image ${FILE_MESSAGES.IMAGE}`);
          continue;
        }
        validFiles.push(file);
      }

      if (validFiles.length === 0) return;

      if (validFiles.length > remainingSlots) {
        showErrorToast(
          `Maximum ${MAX_GALLERY_IMAGES} images are allowed at a time. Only the first ${remainingSlots} image(s) were added.`,
        );
        validFiles = validFiles.slice(0, remainingSlots);
      }

      const startIndex = fields.length;
      const newRows = [];
      const newPreviews = {};
      const selectedCategory = galleryCategories.find(
        (cat) => String(cat._id) === String(form.getValues('galleryCategoryId')),
      );
      const defaultAlt = createImageAlt(selectedCategory?.name || '');

      for (let i = 0; i < validFiles.length; i += 1) {
        const file = validFiles[i];
        const preview = await readFileAsDataUrl(file);
        const rowIndex = startIndex + i;
        newPreviews[`new-${rowIndex}`] = preview;
        newRows.push({
          isExisting: false,
          id: null,
          image: preview,
          imageAlt: defaultAlt,
          altEdited: false,
          file,
          removed: false,
        });
      }

      setImagePreviews((prev) => ({ ...prev, ...newPreviews }));
      append(newRows);
      setTimeout(() => trigger('images'), 0);
    };
    input.click();
  };

  const handleRemoveImageBox = (index) => {
    const row = images[index];
    if (row?.isExisting) {
      if (row.id) {
        setImagePreviews((prev) => {
          const next = { ...prev };
          delete next[row.id];
          return next;
        });
      }
      setValue(`images.${index}.removed`, true, { shouldValidate: true });
    } else {
      setImagePreviews((prev) => {
        const next = { ...prev };
        delete next[`new-${index}`];
        return next;
      });
      remove(index);
    }
    setTimeout(() => trigger('images'), 0);
  };

  const getPreviewSrc = (index) => {
    const row = images[index];
    if (!row) return null;
    const key = row.isExisting && row.id ? row.id : `new-${index}`;
    if (imagePreviews[key]) return imagePreviews[key];
    return row.image ? resolveFileUrl(row.image) : null;
  };

  const handleAddGalleryCategory = () => {
    try {
      window.open('/gallery-category', '_blank');
    } catch (error) {
      console.error('Error in handleAddGalleryCategory:', error);
      toast.error('Failed to open gallery category page', {
        position: TOASTER_POSITION,
      });
    }
  };

  const handleSubmit = async (values) => {
    try {
      const payload = {
        galleryCategoryId: values.galleryCategoryId,
        images: values.images,
      };

      if (isEditMode) {
        await updateGalleryMutation.mutateAsync({
          id: gallery._id,
          ...payload,
        });
      } else {
        await createGalleryMutation.mutateAsync(payload);
      }

      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Gallery operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[760px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Gallery</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-5"
          >
            {/* Searchable Gallery Category Combobox (with Add New) */}
            <FormField
              control={control}
              name="galleryCategoryId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>
                    Gallery Category <span className="text-red-500">*</span>
                  </FormLabel>
                  <Popover open={categoryOpen} onOpenChange={setCategoryOpen}>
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
                          {field.value
                            ? galleryCategories.find(
                                (cat) =>
                                  String(cat._id) === String(field.value),
                              )?.name || 'Select Gallery Category'
                            : isCategoriesLoading
                              ? 'Loading categories...'
                              : 'Select Gallery Category'}
                          <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent
                      className="w-[340px] p-0"
                      align="start"
                      side="bottom"
                      sideOffset={4}
                    >
                      <Command>
                        <CommandInput
                          placeholder="Search Gallery Categories..."
                          className="h-9"
                        />
                        <CommandList>
                          <ScrollArea>
                            <CommandEmpty className="py-6 text-center text-sm">
                              No gallery category found.
                            </CommandEmpty>
                            <CommandGroup>
                              {canAddCategory && (
                                <CommandItem
                                  onSelect={() => {
                                    handleAddGalleryCategory();
                                    setCategoryOpen(false);
                                  }}
                                  className="text-primary cursor-pointer"
                                >
                                  <PlusCircle className="mr-2 h-4 w-4" />
                                  Add New
                                </CommandItem>
                              )}
                              {galleryCategories.map((cat) => (
                                <CommandItem
                                  value={cat.name}
                                  key={cat._id}
                                  onSelect={() => {
                                    setValue(
                                      'galleryCategoryId',
                                      String(cat._id),
                                      { shouldValidate: true },
                                    );
                                    const autoAlt = createImageAlt(cat.name);
                                    (form.getValues('images') || []).forEach(
                                      (imgRow, idx) => {
                                        if (!imgRow?.removed && !imgRow?.altEdited) {
                                          setValue(
                                            `images.${idx}.imageAlt`,
                                            autoAlt,
                                          );
                                        }
                                      },
                                    );
                                    setCategoryOpen(false);
                                  }}
                                >
                                  <Check
                                    className={cn(
                                      'mr-2 h-4 w-4 text-primary',
                                      String(cat._id) === String(field.value)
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

            {/* Multi-select Gallery Images Grid Box */}
            <div className="border rounded-lg shadow-sm p-4 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-md font-medium text-mono">
                    Gallery Images ({visibleFieldIndexes.length}/
                    {MAX_GALLERY_IMAGES}){' '}
                    <span className="text-red-500">*</span>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Select one or multiple images (maximum {MAX_GALLERY_IMAGES}{' '}
                    images allowed at a time). All selected images appear in the
                    boxes below.
                  </p>
                </div>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={handleMultiImageSelect}
                  disabled={
                    isLoading || visibleFieldIndexes.length >= MAX_GALLERY_IMAGES
                  }
                  className="flex items-center gap-2 shrink-0"
                >
                  <PlusCircle className="h-4 w-4" />
                  Select Images
                </Button>
              </div>

              {visibleFieldIndexes.length === 0 ? (
                <div
                  onClick={handleMultiImageSelect}
                  className="border border-dashed rounded-lg p-8 text-center text-sm text-muted-foreground cursor-pointer hover:bg-muted/30 transition-colors"
                >
                  <ImageIcon className="h-8 w-8 mx-auto mb-2 text-muted-foreground/60" />
                  No images selected yet. Click &quot;Select Images&quot; to
                  choose multiple images.
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                  {visibleFieldIndexes.map((index) => {
                    const field = fields[index];
                    const row = images[index] || {};
                    const previewSrc = getPreviewSrc(index);

                    return (
                      <div
                        key={field.id}
                        className="relative border rounded-lg p-2 bg-gray-50/70 space-y-2"
                      >
                        <Button
                          type="button"
                          variant="outline"
                          size="icon"
                          onClick={() => handleRemoveImageBox(index)}
                          disabled={isLoading}
                          title="Remove image"
                          className="absolute -top-2 -right-2 h-5 w-5 rounded-full bg-white text-red-500 hover:text-red-700 hover:bg-red-50 border shadow-sm z-10"
                        >
                          <Trash className="h-3.5 w-3.5" />
                        </Button>

                        <div className="aspect-square w-20 overflow-hidden rounded-md border bg-white flex items-center justify-center">
                          {previewSrc ? (
                            <img
                              src={previewSrc}
                              alt={row.imageAlt || 'Gallery preview'}
                              className="h-20 w-20 object-cover"
                            />
                          ) : (
                            <ImageIcon className="h-8 w-8 text-gray-300" />
                          )}
                        </div>

                        <Input
                          placeholder="Image alt text"
                          value={row.imageAlt || ''}
                          onChange={(e) => {
                            setValue(
                              `images.${index}.altEdited`,
                              e.target.value.trim() !== '',
                            );
                            setValue(
                              `images.${index}.imageAlt`,
                              e.target.value,
                            );
                          }}
                          disabled={isLoading}
                          className="h-8 text-xs bg-white"
                        />
                      </div>
                    );
                  })}
                </div>
              )}

              {(form.formState.errors.images?.message ||
                form.formState.errors.images?.root?.message) && (
                <p className="text-sm text-red-500">
                  {form.formState.errors.images?.message ||
                    form.formState.errors.images?.root?.message}
                </p>
              )}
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

export default GalleryFormModal;
