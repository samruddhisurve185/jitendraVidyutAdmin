'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useCreateUser, useRefetchRoles } from '@/data/user-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import {
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Pencil,
  PlusCircle,
  User,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { UserAddSchema } from '../schemas/userSchema';

const AddUserModal = ({ open, resetFilters, onClose, roles = [] }) => {
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [confirmPasswordVisible, setConfirmPasswordVisible] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [roleOpen, setRoleOpen] = useState(false);
  const router = useRouter();

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-usermanagement-officeusers');

  const createUserMutation = useCreateUser();
  const refetchRoles = useRefetchRoles();
  const isLoading = createUserMutation.isPending;

  const form = useForm({
    resolver: zodResolver(UserAddSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      password: '',
      confirmPassword: '',
      roleId: '',
      status: 'active',
      profileImage: null,
      imageAlt: '',
    },
    mode: 'onChange',
  });

  // Reset form and image preview when modal opens
  useEffect(() => {
    if (open) {
      form.reset({
        firstName: '',
        lastName: '',
        phoneNumber: '',
        email: '',
        password: '',
        confirmPassword: '',
        roleId: '',
        status: 'active',
        profileImage: null,
        imageAlt: '',
      });
      setImagePreview(null);
      refetchRoles();
    }
  }, [open, form]);

  // Validate and reset roleId if selected role is no longer available
  useEffect(() => {
    const selectedRoleId = form.watch('roleId');
    if (selectedRoleId && !roles.find((role) => role._id === selectedRoleId)) {
      form.setValue('roleId', '', { shouldValidate: true, shouldDirty: true });
      form.trigger('roleId');
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              Selected role was removed or deactivated. Please select a new one.
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 3000 },
      );
    }
  }, [roles, form]);

  const handleImageUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) {
        if (file.size > FILE_SIZES.IMAGE) {
          toast.custom(
            () => (
              <Alert variant="mono" icon="destructive" close={false}>
                <AlertIcon>
                  <RiErrorWarningFill />
                </AlertIcon>
                <AlertTitle>Profile Photo {FILE_MESSAGES.IMAGE}.</AlertTitle>
              </Alert>
            ),
            { position: TOASTER_POSITION },
          );
          form.setValue('profileImage', null);
          setImagePreview(null);
          return;
        }

        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreview(reader.result);
        };
        reader.readAsDataURL(file);
        form.setValue('profileImage', file);
      }
    };
    input.click();
  };

  const handleRemoveImage = () => {
    setImagePreview(null);
    form.setValue('profileImage', null);
    form.setValue('imageAlt', '');
  };

  const handleSubmit = async (values) => {
    // Additional client-side check for roleId
    if (!values.roleId) {
      form.setError('roleId', { type: 'manual', message: 'Role is required' });
      form.trigger('roleId');
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>Please select a valid role before saving.</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 3000 },
      );
      return;
    }

    try {
      await createUserMutation.mutateAsync(values);
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Failed to create user:', error);
    }
  };

  const handleAddRole = () => {
    try {
      window.open('/roles/add', '_blank');
    } catch (error) {
      console.error('Error in handleAddRole:', error);
      toast.error('Failed to open role add page', {
        position: TOASTER_POSITION,
      });
    }
  };

  const handleOpenChange = (isOpen) => {
    if (!isOpen) {
      onClose();
    }
  };

  useEffect(() => {
    const handleFocus = () => {
      refetchRoles();
    };

    window.addEventListener('focus', handleFocus);

    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, [refetchRoles]);

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-4 w-full h-full overflow-y-scroll max-w-none sm:max-w-2xl sm:h-auto sm:rounded-lg sm:overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Add Office User</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-12 gap-6">
              <div className="col-span-12">
                <FormField
                  control={form.control}
                  name="profileImage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Profile Photo</FormLabel>
                      <FormControl>
                        <div className="flex flex-col items-center space-y-2">
                          <div className="relative">
                            <Avatar
                              className="h-25 w-25 cursor-pointer rounded-lg"
                              onClick={
                                imagePreview ? undefined : handleImageUpload
                              }
                            >
                              <AvatarImage
                                style={{ objectFit: 'cover' }}
                                src={imagePreview}
                                alt="Profile preview"
                                className="rounded-lg"
                              />
                              <AvatarFallback className="bg-gray-100 rounded-lg">
                                <User className="h-8 w-8 text-gray-400" />
                              </AvatarFallback>
                            </Avatar>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                              onClick={
                                imagePreview
                                  ? handleRemoveImage
                                  : handleImageUpload
                              }
                            >
                              {imagePreview ? (
                                <X className="h-3 w-3" />
                              ) : (
                                <Pencil className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                          <p className="text-xs text-muted-foreground text-center">
                            Click to {imagePreview ? 'remove' : 'upload'} photo
                          </p>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        First Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter first name"
                          {...field}
                          disabled={isLoading}
                          onChange={(e) => {
                            const value = e.target.value.replace(
                              /[^A-Za-z]/g,
                              '',
                            );
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Last Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter last name"
                          {...field}
                          disabled={isLoading}
                          onChange={(e) => {
                            const value = e.target.value.replace(
                              /[^A-Za-z]/g,
                              '',
                            );
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Phone Number <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter phone number"
                          maxLength={10}
                          {...field}
                          disabled={isLoading}
                          onChange={(e) => {
                            const value = e.target.value.replace(/\D/g, '');
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Email <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter email"
                          {...field}
                          disabled={isLoading}
                          onChange={(e) => {
                            const value = e.target.value.replace(
                              /[^a-zA-Z0-9@._-]/g,
                              '',
                            );
                            field.onChange(value);
                          }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Password <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={passwordVisible ? 'text' : 'password'}
                            placeholder="Enter password"
                            {...field}
                            disabled={isLoading}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            mode="icon"
                            size="sm"
                            onClick={() => setPasswordVisible(!passwordVisible)}
                            className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5"
                          >
                            {passwordVisible ? (
                              <Eye className="text-muted-foreground" />
                            ) : (
                              <EyeOff className="text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Confirm Password <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <div className="relative">
                          <Input
                            type={confirmPasswordVisible ? 'text' : 'password'}
                            placeholder="Confirm password"
                            {...field}
                            disabled={isLoading}
                          />
                          <Button
                            type="button"
                            variant="ghost"
                            mode="icon"
                            size="sm"
                            onClick={() =>
                              setConfirmPasswordVisible(!confirmPasswordVisible)
                            }
                            className="absolute end-0 top-1/2 -translate-y-1/2 h-7 w-7 me-1.5"
                          >
                            {confirmPasswordVisible ? (
                              <Eye className="text-muted-foreground" />
                            ) : (
                              <EyeOff className="text-muted-foreground" />
                            )}
                          </Button>
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={form.control}
                  name="roleId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Role <span className="text-red-500">*</span>
                      </FormLabel>
                      <Popover
                        open={roleOpen}
                        onOpenChange={(isOpen) => {
                          setRoleOpen(isOpen);
                          if (isOpen) refetchRoles();
                        }}
                      >
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button
                              variant="outline"
                              role="combobox"
                              disabled={isLoading}
                              className={cn(
                                'w-full justify-between font-normal',
                                !field.value && 'text-muted-foreground',
                              )}
                            >
                              {field.value
                                ? roles.find((role) => role._id === field.value)
                                    ?.name
                                : 'Select Role'}
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent
                          className="w-[var(--radix-popover-trigger-width)] min-w-[260px] p-0"
                          align="start"
                          side="top"
                          sideOffset={4}
                          avoidCollisions={true}
                          collisionPadding={16}
                        >
                          <Command>
                            <CommandInput
                              placeholder="Search Roles..."
                              className="h-9"
                            />
                            <CommandList className="max-h-56 overflow-y-auto">
                              <CommandEmpty className="py-6 text-center text-sm">
                                No role found.
                              </CommandEmpty>
                              <CommandGroup>
                                {/* Add New Role on top */}
                                <CommandItem
                                  onSelect={() => {
                                    handleAddRole();
                                    setRoleOpen(false);
                                  }}
                                  className="text-primary cursor-pointer"
                                >
                                  <PlusCircle className="mr-2 h-4 w-4" />
                                  Add New
                                </CommandItem>
                                {roles.map((role) => (
                                  <CommandItem
                                    value={role.name}
                                    key={role._id}
                                    onSelect={() => {
                                      form.setValue('roleId', role._id, {
                                        shouldValidate: true,
                                      });
                                      setRoleOpen(false);
                                    }}
                                  >
                                    <Check
                                      className={cn(
                                        'mr-2 h-4 w-4 text-primary',
                                        role._id === field.value
                                          ? 'opacity-100'
                                          : 'opacity-0',
                                      )}
                                    />
                                    {role.name}
                                  </CommandItem>
                                ))}
                              </CommandGroup>
                            </CommandList>
                          </Command>
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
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

            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  className="min-w-[74px] bg-transparent"
                >
                  Cancel
                </Button>
              </DialogClose>
              {canAdd && (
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
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default AddUserModal;
