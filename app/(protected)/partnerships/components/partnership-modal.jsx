'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreatePartneship,
  useUpdatePartneship,
} from '@/data/partnership-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { Image, Pencil, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { usePermission } from '@/hooks/use-permission';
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
import { PartnershipSchema } from '../schemas/partnershipSchema';

const PartnershipFormModal = ({
  open,
  resetFilters,
  onClose,
  category,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreatePartneship();
  const updateMutation = useUpdatePartneship();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(PartnershipSchema),
    defaultValues: {
      name: '',
      type: 'partner',
      sequence: '',
      image: null,
      imageAlt: '',
      removeImage: false,
    },
    mode: 'onChange',
  });

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canUpdate = permissions.includes(
    'update-websitemanagement-partnerships',
  );
  const canAdd = permissions.includes('add-websitemanagement-partnerships');

  useEffect(() => {
    if (open) {
      if (isEditMode && category) {
        const defaultAlt = createImageAlt(category.name || '');
        const existingAlt = category.imageAlt || '';
        form.reset({
          name: category.name || '',
          type: category.type || 'partner',
          sequence: category.sequence || '',
          image: null,
          removeImage: false,
          imageAlt: existingAlt || defaultAlt,
        });
        setIsImageAltEdited(
          Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
        );
        if (category.image && category.image !== '') {
          setImagePreview(resolveFileUrl(category.image));
        } else {
          setImagePreview(null);
        }
      } else {
        form.reset({
          name: '',
          type: 'partner',
          sequence: '',
          imageAlt: '',
          image: null,
          removeImage: false,
        });
        setImagePreview(null);
        setIsImageAltEdited(false);
      }
      form.clearErrors();
    }
  }, [open, category, isEditMode, form]);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      // if (file) {
      //   if (file.size > FILE_SIZES.IMAGE) {
      //     toast.custom(
      //       () => (
      //         <Alert variant="mono" icon="destructive" close={false}>
      //           <AlertIcon>
      //             <RiErrorWarningFill />
      //           </AlertIcon>
      //           <AlertTitle>Image {FILE_MESSAGES.IMAGE}</AlertTitle>
      //         </Alert>
      //       ),
      //       { position: TOASTER_POSITION },
      //     );

      //     form.setValue('image', null);
      //     form.setValue('removeImage', true);
      //     setImagePreview(null);
      //     return;
      //   }
      //   const reader = new FileReader();
      //   reader.onloadend = () => {
      //     setImagePreview(reader.result);
      //   };
      //   reader.readAsDataURL(file);
      //   form.setValue('image', file);
      //   form.setValue('removeImage', false);
      // }

      if (file) {
        if (file.size > FILE_SIZES.IMAGE) {
          toast.custom(
            () => (
              <Alert variant="mono" icon="destructive" close={false}>
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Image {FILE_MESSAGES.IMAGE}</AlertTitle>
              </Alert>
            ),
            { position: TOASTER_POSITION },
          );

          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };

        reader.readAsDataURL(file);
        form.setValue('image', file);
        form.setValue('removeImage', false);
      }
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('image', null);
    form.setValue('removeImage', true);
    form.trigger('image');
  };

  const handleSubmit = async (values) => {
    try {
      // if (isEditMode) {
      //   await updateMutation.mutateAsync({
      //     id: category._id,
      //     ...values,
      //     removeImage: values.removeImage ? 'true' : 'false',
      //   });
      // } else {
      //   await createMutation.mutateAsync(values);
      // }

      if (isEditMode) {
        const updateData = {
          id: category._id,
          name: values.name,
          type: values.type,
          imageAlt: values.imageAlt,
          sequence: values.sequence,
        };

        if (values.removeImage) {
          updateData.removeImage = 'true';
        }

        if (values.image && values.image instanceof File) {
          updateData.image = values.image;
        }

        await updateMutation.mutateAsync(updateData);
      } else {
        await createMutation.mutateAsync(values);
      }
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-[525px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Partnership</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            {/* IMAGE SECTION - CENTERED */}
            <FormField
              control={form.control}
              name="image"
              render={({ field }) => (
                <FormItem className="flex flex-col items-center">
                  <FormLabel className="text-center">Image</FormLabel>
                  <FormControl>
                    <div className="flex flex-col items-center space-y-2">
                      <div className="relative">
                        <Avatar
                          className={`h-25 w-25 rounded-lg ${
                            imagePreview ||
                            (isEditMode &&
                              category?.image &&
                              !form.getValues('removeImage')) ||
                            isLoading
                              ? ''
                              : 'cursor-pointer'
                          }`}
                          onClick={
                            imagePreview ||
                            (isEditMode &&
                              category?.image &&
                              !form.getValues('removeImage')) ||
                            isLoading
                              ? undefined
                              : handleImageUpload
                          }
                        >
                          <AvatarImage
                            src={imagePreview || undefined}
                            alt="Profile preview"
                            className="rounded-lg object-cover"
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
                          onClick={
                            imagePreview ||
                            (isEditMode &&
                              category?.image &&
                              !form.getValues('removeImage'))
                              ? handleRemoveImage
                              : handleImageUpload
                          }
                          disabled={isLoading}
                        >
                          {imagePreview ||
                          (isEditMode &&
                            category?.image &&
                            !form.getValues('removeImage')) ? (
                            <X className="h-3 w-3" />
                          ) : (
                            <Pencil className="h-3 w-3" />
                          )}
                        </Button>
                      </div>

                      <p className="text-xs text-muted-foreground text-center">
                        Click to{' '}
                        {imagePreview ||
                        (isEditMode &&
                          category?.image &&
                          !form.getValues('removeImage'))
                          ? 'remove'
                          : 'upload'}{' '}
                        image
                      </p>
                    </div>
                  </FormControl>

                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="col-span-12 mt-4 grid grid-cols-12 gap-5 md:col-span-8 md:mt-0">
              <div className="col-span-8">
                {/* Name Field */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Partnership Name"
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
              </div>

              <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="partner">Partner</SelectItem>
                          <SelectItem value="client">Client</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-7">
                {/* Image Alt Field */}
                <FormField
                  control={form.control}
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image Alt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Image Alt"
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
              </div>
              <div className="col-span-5">
                {/* Sequence Field */}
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
                          placeholder="Enter Sequence"
                          {...field}
                          disabled={isLoading}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          }}
                          onChange={(e) => {
                            const value = +e.target.value;
                            field.onChange(value);
                          }}
                          value={field.value === 0 ? '' : field.value}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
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

export default PartnershipFormModal;
