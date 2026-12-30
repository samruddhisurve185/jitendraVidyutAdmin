'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useUpdateOwner } from '@/data/owner-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import {
  Check,
  ChevronDown,
  Pencil,
  PlusCircle,
  RotateCcw,
  User,
  X,
} from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { usePermission } from '@/hooks/use-permission';
import { useAuth } from '@/providers/auth-provider';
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
import { OwnerEditSchema } from '../schemas/ownerSchema';

const EditOwnerModal = ({
  open,
  resetFilters,
  onClose,
  owner,
  subcategories,
  refetchSubcategories,
}) => {
  const [imagePreview, setImagePreview] = useState(null);
  const router = useRouter();

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canUpdate = permissions.includes('update-usermanagement-owners');

  const updateOwnerMutation = useUpdateOwner();
  const isLoading = updateOwnerMutation.isPending;
  const { owner: loggedInUser } = useAuth();
  const isEditingSelf = owner && loggedInUser && owner._id === loggedInUser._id;

  const form = useForm({
    resolver: zodResolver(OwnerEditSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      phoneNumber: '',
      email: '',
      gender: '',
      status: 'active',
    },
    mode: 'onChange',
  });

  useEffect(() => {
    if (open && owner) {
      const formValues = {
        firstName: owner.firstName || '',
        lastName: owner.lastName || '',
        phoneNumber: owner.phone || '',
        email: owner.email || '',
        gender: owner.gender || '',
        status: owner.status ? 'active' : 'inactive',
      };

      form.reset(formValues);
    }
  }, [open, owner, form]);

  const handleSubmit = async (values) => {
    try {
      const updateData = {
        id: owner._id,
        ...values,
      };
      console.log('Form values:', updateData);
      await updateOwnerMutation.mutateAsync(updateData);
      resetFilters();
      onClose();
    } catch (error) {
      console.error('Failed to update owner:', error);
    }
  };

  const handleOpenChange = (open) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="p-4 w-full h-full overflow-y-scroll max-w-none sm:max-w-2xl sm:h-auto sm:rounded-lg sm:overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Owner</DialogTitle>
        </DialogHeader>
        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-6"
          >
            <div className="grid grid-cols-12 gap-6">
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
                          disabled={isLoading || isEditingSelf}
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
                          disabled={isLoading || isEditingSelf}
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
                  name="gender"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Gender <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Gender" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="Male">Male</SelectItem>
                          <SelectItem value="Female">Female</SelectItem>
                          <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                      </Select>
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
                        disabled={isLoading || isEditingSelf}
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
              {canUpdate && (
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

export default EditOwnerModal;
