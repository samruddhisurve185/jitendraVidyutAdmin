'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useCreateAuthor, useUpdateAuthor } from '@/data/author-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Image as ImageIcon, Pencil, X } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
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
import { AuthorSchema } from '../schemas/authorSchema';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const SALUTATION_OPTIONS = ['Mr', 'Mrs', 'Miss', 'Dr', 'Adv'];

const AuthorFormModal = ({
  open,
  resetFilters,
  onClose,
  author,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreateAuthor();
  const updateMutation = useUpdateAuthor();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(AuthorSchema),
    defaultValues: {
      salutation: '',
      name: '',
      image: null,
      imageAlt: '',
      bio: '',
      designation: '',
      removeImage: false,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && author) {
      const defaultAlt = createImageAlt(author.name || '');
      const existingAlt = author.imageAlt || '';
      form.reset({
        salutation: author.salutation || '',
        name: author.name || '',
        image: null,
        imageAlt: existingAlt || defaultAlt,
        bio: author.bio || '',
        designation: author.designation || '',
        removeImage: false,
      });
      setImagePreview(resolveFileUrl(author.image) || null);
      setIsImageAltEdited(
        Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
      );
    } else {
      form.reset({
        salutation: '',
        name: '',
        image: null,
        imageAlt: '',
        bio: '',
        designation: '',
        removeImage: false,
      });
      setImagePreview(null);
      setIsImageAltEdited(false);
    }

    form.clearErrors();
  }, [open, author, isEditMode, form]);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept =
      '.jpg,.jpeg,.webp,.png,image/jpeg,image/jpg,image/webp,image/png';

    input.onchange = (event) => {
      const file = event.target.files?.[0];
      if (!file) return;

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
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
      form.setValue('image', file, { shouldValidate: true });
      form.setValue('removeImage', false);
    };

    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('image', null, { shouldValidate: true });
    form.setValue('removeImage', true);
  };

  const handleSubmit = async (values) => {
    try {
      const submissionData = {
        ...values,
        removeImage: values.removeImage ? 'true' : 'false',
      };

      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: author._id,
          ...submissionData,
        });
      } else {
        await createMutation.mutateAsync(submissionData);
      }
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[850px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Author</DialogTitle>
        </DialogHeader>

        <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
          {/* Row 1: image on the left, fields on the right, vertically centered */}
          <div className="grid grid-cols-12 items-center gap-6">
            {/* LEFT: profile image */}
            <div className="col-span-12 flex items-center justify-center md:col-span-4">
              <FormField
                control={form.control}
                name="image"
                render={() => (
                  <FormItem className="flex flex-col items-center">
                    <FormLabel className="mb-2">Profile Image</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Avatar
                          className={cn(
                            'h-22 w-22 rounded-lg',
                            !(imagePreview && !form.getValues('removeImage')) &&
                              !isLoading &&
                              'cursor-pointer',
                          )}
                          onClick={
                            (imagePreview && !form.getValues('removeImage')) ||
                            isLoading
                              ? undefined
                              : handleImageUpload
                          }
                        >
                          <AvatarImage
                            src={imagePreview || undefined}
                            alt={form.getValues('imageAlt') || 'Author image'}
                            className="rounded-lg object-cover"
                          />
                          <AvatarFallback className="rounded-lg bg-gray-100">
                            <ImageIcon className="h-6 w-6 text-gray-400" />
                          </AvatarFallback>
                        </Avatar>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-white p-0"
                          onClick={
                            imagePreview && !form.getValues('removeImage')
                              ? handleRemoveImage
                              : handleImageUpload
                          }
                          disabled={isLoading}
                          aria-label={
                            imagePreview && !form.getValues('removeImage')
                              ? 'Remove profile image'
                              : 'Upload profile image'
                          }
                        >
                          {imagePreview && !form.getValues('removeImage') ? (
                            <X className="h-4 w-4" />
                          ) : (
                            <Pencil className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                    </FormControl>
                    <p className="mt-2 text-center text-xs text-muted-foreground">
                      Click to upload or remove profile photo
                    </p>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* RIGHT: content fields */}
              <div className="col-span-12 mt-4 grid grid-cols-12 gap-5 md:col-span-8 md:mt-0">
                <div className="col-span-4">
                <FormField
                  control={form.control}
                  name="salutation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Salutation</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ''}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select salutation" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {SALUTATION_OPTIONS.map((salutation) => (
                            <SelectItem key={salutation} value={salutation}>
                              {salutation}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                </div>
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
                          placeholder="Enter name"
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
                <div className="col-span-7">
                <FormField
                  control={form.control}
                  name="designation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Designation</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter designation"
                          {...field}
                          value={field.value || ''}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                </div>
                <div className="col-span-5">
                <FormField
                  control={form.control}
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile Image Alt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter profile image alt text"
                          {...field}
                          value={field.value || ''}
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
            </div>
          </div>

          {/* Row 2: Bio, full width (12 cols) */}
          <div className="grid grid-cols-12">
            <div className="col-span-12">
              <Controller
                name="bio"
                control={form.control}
                render={({
                  field: { onChange, value, onBlur },
                  fieldState: { error },
                }) => (
                  <>
                    <FormLabel>Bio</FormLabel>
                    <SummernoteEditor
                      id="bio"
                      placeholder="Add Bio"
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      className={cn(error && 'border-red-500')}
                    />
                    {error && (
                      <p className="mt-1 text-sm text-red-500">{error.message}</p>
                    )}
                  </>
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
  
export default AuthorFormModal;
