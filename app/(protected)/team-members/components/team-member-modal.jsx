'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateTeamMember,
  useGetTeamMemberServiceOptions,
  useUpdateTeamMember,
} from '@/data/team-member-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Image as ImageIcon, Pencil, X } from 'lucide-react';
import { Controller, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { cn } from '@/lib/utils';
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
import { TeamMemberSchema } from '../schemas/teamMemberSchema';
import MultiSelectCombobox from '../../blogs/components/multi-select-combobox';

const SummernoteEditor = dynamic(
  () => import('../../hyplapcomp/components/SummernoteEditor'),
  { ssr: false },
);

const SALUTATION_OPTIONS = ['Mr', 'Mrs', 'Miss', 'Dr', 'Adv'];

const TeamMemberFormModal = ({
  open,
  resetFilters,
  onClose,
  teamMember,
  mode = 'add',
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const [isImageAltEdited, setIsImageAltEdited] = useState(false);
  const isEditMode = mode === 'edit';
  const createMutation = useCreateTeamMember();
  const updateMutation = useUpdateTeamMember();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const { permissions } = usePermission();
  const canAdd = permissions.includes('add-websitemanagement-teammembers');
  const canUpdate = permissions.includes(
    'update-websitemanagement-teammembers',
  );
  const canAddService = permissions.includes('add-websitemanagement-services');

  const {
    data: services = [],
    isLoading: isServicesLoading,
    refetch: refetchServices,
  } = useGetTeamMemberServiceOptions();

  useEffect(() => {
    const handleFocus = () => {
      refetchServices();
    };
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, [refetchServices]);

  const form = useForm({
    resolver: zodResolver(TeamMemberSchema),
    defaultValues: {
      salutation: '',
      name: '',
      email: '',
      phone: '',
      designation: '',
      department: '',
      enrollNumber: '',
      customField: '',
      services: [],
      bio: '',
      linkedinLink: '',
      othersocialMediaLink1: '',
      othersocialMediaLink2: '',
      sequence: '',
      image: null,
      imageAlt: '',
      removeImage: false,
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && teamMember) {
      const defaultAlt = createImageAlt(teamMember.name || '');
      const existingAlt = teamMember.imageAlt || '';
      form.reset({
        salutation: teamMember.salutation || '',
        name: teamMember.name || '',
        email: teamMember.email || '',
        phone: teamMember.phone || '',
        designation: teamMember.designation || '',
        department: teamMember.department || '',
        enrollNumber: teamMember.enrollNumber || '',
        customField: teamMember.customField || '',
        services: Array.isArray(teamMember.services)
          ? teamMember.services.map((s) =>
              String(s && typeof s === 'object' ? s._id : s),
            )
          : [],
        bio: teamMember.bio || '',
        linkedinLink: teamMember.linkedinLink || '',
        othersocialMediaLink1: teamMember.othersocialMediaLink1 || '',
        othersocialMediaLink2: teamMember.othersocialMediaLink2 || '',
        sequence: teamMember.sequence ?? '',
        image: null,
        imageAlt: existingAlt || defaultAlt,
        removeImage: false,
      });
      setImagePreview(resolveFileUrl(teamMember.image) || null);
      setIsImageAltEdited(
        Boolean(existingAlt.trim() && existingAlt.trim() !== defaultAlt),
      );
    } else {
      form.reset({
        salutation: '',
        name: '',
        email: '',
        phone: '',
        designation: '',
        department: '',
        enrollNumber: '',
        customField: '',
        services: [],
        bio: '',
        linkedinLink: '',
        othersocialMediaLink1: '',
        othersocialMediaLink2: '',
        sequence: '',
        image: null,
        imageAlt: '',
        removeImage: false,
      });
      setImagePreview(null);
      setIsImageAltEdited(false);
    }

    form.clearErrors();
  }, [open, teamMember, isEditMode, form]);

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
          id: teamMember._id,
          ...submissionData,
        });
      } else {
        await createMutation.mutateAsync(submissionData);
      }
      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  const hasImage =
    Boolean(imagePreview) && !form.watch('removeImage');

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[900px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit' : 'Add'} Team Member
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-4"
          >
            {/* Row 1: profile image on the left, primary fields on the right */}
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
                              !hasImage && !isLoading && 'cursor-pointer',
                            )}
                            onClick={
                              hasImage || isLoading
                                ? undefined
                                : handleImageUpload
                            }
                          >
                            <AvatarImage
                              src={imagePreview || undefined}
                              alt={
                                form.getValues('imageAlt') ||
                                'Team member image'
                              }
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
                              hasImage ? handleRemoveImage : handleImageUpload
                            }
                            disabled={isLoading}
                            aria-label={
                              hasImage
                                ? 'Remove profile image'
                                : 'Upload profile image'
                            }
                          >
                            {hasImage ? (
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

              {/* RIGHT: salutation, name, email, phone */}
              <div className="col-span-12 mt-4 grid grid-cols-12 gap-4 md:col-span-8 md:mt-0">
                <div className="col-span-12 sm:col-span-4">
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

                <div className="col-span-12 sm:col-span-8">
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

                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="Enter email"
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="col-span-12 sm:col-span-6">
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter phone number"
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
            </div>

            {/* Row 2: designation, department, enroll number */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="designation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Designation <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter designation"
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter department"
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

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="enrollNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Enroll Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter enroll number"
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
            </div>

            {/* Row 3: sequence, profile image alt */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-4">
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
                          placeholder="Sequence"
                          disabled={isLoading}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          }}
                          onChange={(e) => {
                            const raw = e.target.value;
                            field.onChange(raw === '' ? '' : Number(raw));
                          }}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                          value={
                            field.value === 0 || field.value === ''
                              ? ''
                              : field.value
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="imageAlt"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Image Alt</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Image alt"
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

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="customField"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Field</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter custom field"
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
            </div>

            {/* Row 4: Services (multi-select) */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12">
                <FormField
                  control={form.control}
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
            </div>

            {/* Row 5: Social Media Links */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="linkedinLink"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>LinkedIn Link</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://linkedin.com/in/..."
                          {...field}
                          value={field.value || ''}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            form.trigger([
                              'linkedinLink',
                              'othersocialMediaLink1',
                              'othersocialMediaLink2',
                            ]);
                          }}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="othersocialMediaLink1"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other Social Media Link 1</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..."
                          {...field}
                          value={field.value || ''}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            form.trigger([
                              'linkedinLink',
                              'othersocialMediaLink1',
                              'othersocialMediaLink2',
                            ]);
                          }}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-4">
                <FormField
                  control={form.control}
                  name="othersocialMediaLink2"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Other Social Media Link 2</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="https://..."
                          {...field}
                          value={field.value || ''}
                          onChange={(e) => {
                            field.onChange(e.target.value);
                            form.trigger([
                              'linkedinLink',
                              'othersocialMediaLink1',
                              'othersocialMediaLink2',
                            ]);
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

            {/* Row 4: Bio */}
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
                        id="team-member-bio"
                        placeholder="Add Bio"
                        value={value || ''}
                        onChange={onChange}
                        onBlur={onBlur}
                        className={cn(error && 'border-red-500')}
                      />
                      {error && (
                        <p className="mt-1 text-sm text-red-500">
                          {error.message}
                        </p>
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
              {canAdd && !isEditMode && (
                <Button
                  type="submit"
                  className="min-w-[74px]"
                  disabled={!form.formState.isValid || isLoading}
                >
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              )}
              {canUpdate && isEditMode && (
                <Button
                  type="submit"
                  className="min-w-[74px]"
                  disabled={!form.formState.isValid || isLoading}
                >
                  {isLoading && <Spinner className="mr-2 h-4 w-4" />}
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

export default TeamMemberFormModal;
