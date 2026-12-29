'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateCaseStudyCategory,
  useUpdateCaseStudyCategory,
} from '@/data/casestudycategory-api';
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
import { CaseStudyCategorySchema } from '../schemas/caseStudyCategorySchema';

const CaseStudyCategoryFormModal = ({
  open,
  resetFilters,
  onClose,
  category,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreateCaseStudyCategory();
  const updateMutation = useUpdateCaseStudyCategory();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(CaseStudyCategorySchema),
    defaultValues: {
      name: '',
      imageAlt: '',
      sequence: '1',
      status: 'active',
      image: null,
      removeImage: false,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open) {
      if (isEditMode && category) {
        const defaultAlt = createImageAlt(category.name || '');
        const existingAlt = category.imageAlt || '';
        form.reset({
          name: category.name || '',
          imageAlt: existingAlt || defaultAlt,
          sequence: String(category.sequence ?? 1),
          image: null,
          removeImage: false,
          status:
            category.status === true || category.status === 'active'
              ? 'active'
              : 'inactive',
        });
        setImagePreview(resolveFileUrl(category.image) || null);
        setIsImageAltEdited(
          Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
        );
      } else {
        form.reset({
          name: '',
          imageAlt: '',
          sequence: '1',
          status: 'active',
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
    input.accept =
      '.jpg,.jpeg,.webp,.png,image/jpeg,image/jpg,image/webp,image/png';
    input.onchange = (e) => {
      const file = e.target.files?.[0];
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
        form.setValue('image', file, { shouldValidate: true });
        form.setValue('removeImage', false, { shouldValidate: true });
      }
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('image', null, { shouldValidate: true });
    form.setValue('removeImage', true, { shouldValidate: true });
    form.trigger('image');
  };

  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: category._id,
          ...values,
        });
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
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit' : 'Add'} Case Study Category
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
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
                          style={{ objectFit: 'cover' }}
                          src={imagePreview}
                          alt={category?.name || 'Case study category'}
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
                  </FormControl>
                  <p className="text-xs text-muted-foreground text-center">
                    Click to{' '}
                    {imagePreview ||
                    (isEditMode &&
                      category?.image &&
                      !form.getValues('removeImage'))
                      ? 'remove'
                      : 'upload'}{' '}
                    photo
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-8">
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
                          placeholder="Enter Category Name"
                          {...field}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            field.onChange(nextName);
                            if (!isImageAltEdited) {
                              form.setValue(
                                'imageAlt',
                                createImageAlt(nextName),
                                {
                                  shouldValidate: true,
                                },
                              );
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
              <div className="col-span-8">
                <FormField
                  control={form.control}
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image Alt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Describe the category image"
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
              <div className="col-span-4">
                <FormField
                  control={form.control}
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

export default CaseStudyCategoryFormModal;
