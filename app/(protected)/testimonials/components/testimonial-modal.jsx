'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateTestimonial,
  useUpdateTestimonial,
} from '@/data/testimonial-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Image, Pencil, Star, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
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
import { Textarea } from '@/components/ui/textarea';
import { TestimonialSchema } from '../schemas/testimonialSchema';

const TestimonialFormModal = ({ open, onClose, testimonial, mode = 'add' }) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [hoveredStar, setHoveredStar] = useState(0);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreateTestimonial();
  const updateMutation = useUpdateTestimonial();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(TestimonialSchema),
    defaultValues: {
      name: '',
      rating: 0,
      sequence: 0,
      status: 'active',
      location: '',
      category: 'general',
      comment: '',
      profileImage: null,
      imageAlt: '',
      removeImage: false,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && testimonial) {
      const defaultAlt = createImageAlt(testimonial.name || '');
      const existingAlt = testimonial.profileImageAlt || '';
      form.reset({
        name: testimonial.name || '',
        rating: Number(testimonial.rating) || 0,
        sequence:
          testimonial.sequence === undefined ||
          testimonial.sequence === null ||
          testimonial.sequence === ''
            ? 0
            : Number(testimonial.sequence),
        status: testimonial.status ? 'active' : 'inactive',
        location: testimonial.location || '',
        category: testimonial.isGeneral ? 'general' : 'service',
        comment: testimonial.comment || '',
        profileImage: null,
        imageAlt: existingAlt || defaultAlt,
        removeImage: false,
      });
      setIsImageAltEdited(
        Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
      );

      const profileImage =
        typeof testimonial.profileImage === 'string'
          ? testimonial.profileImage
          : '';
      setImagePreview(resolveFileUrl(profileImage) || null);
    } else {
      form.reset({
        name: '',
        rating: 0,
        sequence: 0,
        status: 'active',
        location: '',
        category: 'general',
        comment: '',
        profileImage: null,
        imageAlt: '',
        removeImage: false,
      });
      setImagePreview(null);
      setIsImageAltEdited(false);
    }

    setHoveredStar(0);
    form.clearErrors();
  }, [open, testimonial, isEditMode, form]);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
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
      form.setValue('profileImage', file, {
        shouldValidate: true,
        shouldDirty: true,
      });
      form.setValue('removeImage', false, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('profileImage', null, {
      shouldValidate: true,
      shouldDirty: true,
    });
    form.setValue('removeImage', true, { shouldValidate: true });
  };

  const handleCategoryChange = (category) => {
    form.setValue('category', category, {
      shouldValidate: true,
      shouldDirty: true,
    });
  };

  const handleSubmit = async (values) => {
    try {
      if (isEditMode) {
        await updateMutation.mutateAsync({
          id: testimonial._id,
          ...values,
        });
      } else {
        await createMutation.mutateAsync({
          ...values,
          removeImage: false,
        });
      }
      onClose();
    } catch (error) {
      console.error('Testimonial operation failed:', error);
    }
  };

  const handleStarClick = (rating) => {
    form.setValue('rating', rating, {
      shouldValidate: true,
      shouldDirty: true,
      shouldTouch: true,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-[860px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Testimonial</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
              <div className="space-y-4 md:col-span-4">
                <FormField
                  control={form.control}
                  name="profileImage"
                  render={() => {
                    const hasImage =
                      Boolean(imagePreview) ||
                      (isEditMode &&
                        typeof testimonial?.profileImage === 'string' &&
                        Boolean(testimonial.profileImage) &&
                        !form.watch('removeImage'));

                    return (
                      <FormItem>
                        <FormLabel>Profile Image</FormLabel>
                        <FormControl>
                          <div className="flex flex-col items-center gap-3">
                            <div className="relative">
                              <Avatar className="h-25 w-25 rounded-lg">
                                <AvatarImage
                                  src={imagePreview || undefined}
                                  alt={form.watch('imageAlt') || 'Testimonial'}
                                  className="rounded-lg object-cover"
                                />
                                <AvatarFallback className="rounded-lg bg-gray-100">
                                  <Image className="h-10 w-10 text-gray-400" />
                                </AvatarFallback>
                              </Avatar>
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-white p-0"
                                onClick={
                                  hasImage
                                    ? handleRemoveImage
                                    : handleImageUpload
                                }
                                disabled={isLoading}
                                aria-label={
                                  hasImage
                                    ? 'Remove profile image'
                                    : 'Upload profile image'
                                }
                              >
                                {hasImage ? (
                                  <X className="h-3 w-3" />
                                ) : (
                                  <Pencil className="h-3 w-3" />
                                )}
                              </Button>
                            </div>
                            <p className="text-center text-xs text-muted-foreground">
                              Click the icon to {hasImage ? 'remove' : 'upload'}{' '}
                              a photo.
                            </p>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
              </div>

              <div className="space-y-4 md:col-span-8">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                  <div className="md:col-span-8">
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
                                  form.setValue(
                                    'imageAlt',
                                    createImageAlt(nextName),
                                    { shouldValidate: true },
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

                  <div className="md:col-span-4">
                    <FormField
                      control={form.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>
                            Category <span className="text-red-500">*</span>
                          </FormLabel>
                          <Select
                            onValueChange={handleCategoryChange}
                            value={field.value}
                            disabled={isLoading}
                          >
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="general">General</SelectItem>
                              <SelectItem value="service">Service</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
                            min="1"
                            max="999"
                            step="1"
                            placeholder="Enter sequence"
                            value={field.value === 0 ? '' : field.value}
                            onChange={(event) => {
                              const { value } = event.target;
                              field.onChange(Number(value));
                            }}
                            onBlur={field.onBlur}
                            name={field.name}
                            ref={field.ref}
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
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              <FormField
                control={form.control}
                name="imageAlt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Image Alt</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter image alt text"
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
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Location</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter location"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rating"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Rating <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <div>
                        <div
                          className="flex items-center"
                          role="group"
                          aria-label="Select a rating"
                        >
                          {[1, 2, 3, 4, 5].map((rating) => (
                            <button
                              key={rating}
                              type="button"
                              aria-label={`Rate ${rating} ${
                                rating === 1 ? 'star' : 'stars'
                              }`}
                              aria-pressed={field.value === rating}
                              onMouseEnter={() => setHoveredStar(rating)}
                              onMouseLeave={() => setHoveredStar(0)}
                              onClick={() => handleStarClick(rating)}
                              disabled={isLoading}
                              className="rounded-sm p-1 transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              <Star
                                className={cn(
                                  'h-6 w-6',
                                  rating <= (hoveredStar || field.value || 0)
                                    ? 'fill-yellow-400 text-yellow-400'
                                    : 'text-gray-300',
                                )}
                              />
                            </button>
                          ))}
                        </div>
                        <p className="mt-1 text-xs text-muted-foreground">
                          Click a star to rate.
                        </p>
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-12">
              <div className="col-span-12">
                <FormField
                  control={form.control}
                  name="comment"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Comment <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Enter testimonial comment"
                          className="min-h-[100px]"
                          maxLength={500}
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button type="button" variant="outline" disabled={isLoading}>
                  Cancel
                </Button>
              </DialogClose>
              <Button
                type="submit"
                disabled={!form.formState.isValid || isLoading}
              >
                {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                {isLoading
                  ? isEditMode
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditMode
                    ? 'Save Changes'
                    : 'Add Testimonial'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default TestimonialFormModal;
