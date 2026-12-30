'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useCreateIndustry, useUpdateIndustry } from '@/data/industry-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Image, Pencil, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import { IndustrySchema } from '../schemas/industrySchema';

const EMPTY_VALUES = {
  name: '',
  imageAlt: '',
  sequence: '1',
  status: 'active',
  image: null,
  removeImage: false,
};

const IndustryFormModal = ({
  open,
  resetFilters,
  onClose,
  onSuccess,
  industry,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreateIndustry();
  const updateMutation = useUpdateIndustry();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(IndustrySchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && industry) {
      const defaultAlt = createImageAlt(industry.name || '');
      const existingAlt = industry.imageAlt || '';
      form.reset({
        name: industry.name || '',
        imageAlt: existingAlt || defaultAlt,
        sequence: String(industry.sequence ?? 1),
        status:
          industry.status === true || industry.status === 'active'
            ? 'active'
            : 'inactive',
        image: null,
        removeImage: false,
      });
      setImagePreview(resolveFileUrl(industry.image) || null);
      setIsImageAltEdited(
        Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
      );
    } else {
      form.reset(EMPTY_VALUES);
      setImagePreview(null);
      setIsImageAltEdited(false);
    }
    form.clearErrors();
  }, [open, industry, isEditMode, form]);

  const hasImage = Boolean(imagePreview);

  const showImageError = (message) =>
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

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept =
      '.jpg,.jpeg,.webp,.png,image/jpeg,image/jpg,image/webp,image/png';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > FILE_SIZES.IMAGE) {
        showImageError(`Image ${FILE_MESSAGES.IMAGE}`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);

      form.setValue('image', file, { shouldValidate: true });
      form.setValue('removeImage', false, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('image', null, { shouldValidate: true });
    // only meaningful when there is a saved image on the server
    form.setValue('removeImage', Boolean(isEditMode && industry?.image), {
      shouldValidate: true,
    });
  };

  const handleSubmit = async (values) => {
    try {
      const result = isEditMode
        ? await updateMutation.mutateAsync({ id: industry._id, ...values })
        : await createMutation.mutateAsync(values);

      resetFilters?.();
      onSuccess?.(result?.data);
      onClose();
    } catch (error) {
      // toast is already shown by the mutation's onError
      console.error('Operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Industry</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
            {/* IMAGE */}
            <FormField
              control={form.control}
              name="image"
              render={() => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel>Image</FormLabel>
                  <FormControl>
                    <div className="relative">
                      <Avatar
                        className={`h-24 w-24 rounded-lg ${
                          hasImage || isLoading ? '' : 'cursor-pointer'
                        }`}
                        onClick={
                          hasImage || isLoading ? undefined : handleImageUpload
                        }
                      >
                        <AvatarImage
                          style={{ objectFit: 'cover' }}
                          src={imagePreview || undefined}
                          alt={industry?.name || 'Industry'}
                          className="rounded-lg"
                        />
                        <AvatarFallback className="bg-gray-100 rounded-lg">
                          <Image className="h-10 w-10 text-gray-400" />
                        </AvatarFallback>
                      </Avatar>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                        onClick={hasImage ? handleRemoveImage : handleImageUpload}
                        disabled={isLoading}
                      >
                        {hasImage ? (
                          <X className="h-3 w-3" />
                        ) : (
                          <Pencil className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </FormControl>
                  <p className="text-xs text-muted-foreground text-center">
                    Click to {hasImage ? 'remove' : 'upload'} photo
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-12 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="col-span-8">
                    <FormLabel>
                      Name <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter industry name"
                        {...field}
                        onChange={(e) => {
                          const nextName = e.target.value;
                          field.onChange(nextName);
                          if (!isImageAltEdited) {
                            form.setValue('imageAlt', createImageAlt(nextName), {
                              shouldValidate: true,
                            });
                          }
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sequence"
                render={({ field }) => (
                  <FormItem className="col-span-4">
                    <FormLabel>
                      Sequence <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        step="1"
                        placeholder="1"
                        {...field}
                        onKeyDown={(e) => {
                          if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        onChange={(e) => {
                          const sanitized = e.target.value.replace(/\D/g, '');
                          field.onChange(sanitized);
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-12 gap-4">
              <FormField
                control={form.control}
                name="imageAlt"
                render={({ field }) => (
                  <FormItem className="col-span-8">
                    <FormLabel>Image Alt</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Describe the industry image"
                        {...field}
                        onChange={(e) => {
                          setIsImageAltEdited(e.target.value.trim() !== '');
                          field.onChange(e.target.value);
                        }}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="col-span-4">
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
            </div>

            <DialogFooter>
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
              <Button
                type="submit"
                className="min-w-[74px]"
                disabled={!form.formState.isValid || isLoading}
              >
                {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                {isLoading
                  ? isEditMode
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditMode
                    ? 'Save Changes'
                    : 'Add'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default IndustryFormModal;