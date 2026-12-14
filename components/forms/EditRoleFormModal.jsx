// src/components/forms/EditRoleFormModal.jsx
'use client';

import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const EditRoleFormModal = ({
  isOpen,
  onClose,
  roleData,
  onUpdateRole,
  isLoading,
}) => {
  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset, // Used to reset form fields
    formState: { errors, isValid, isDirty },
  } = useForm({
    mode: 'onChange', // Validation triggers on change
    defaultValues: {
      name: '',
      status: 'active',
    },
  });

  // Watch the status field for the Select component's value
  const currentStatus = watch('status');

  // Effect to reset form with new roleData when the modal opens or roleData changes
  useEffect(() => {
    if (roleData) {
      reset({
        name: roleData.name,
        status: roleData.status,
      });
    }
  }, [roleData, reset]);

  const onSubmit = async (data) => {
    // Pass the role's ID along with the updated data
    await onUpdateRole({ ...data, id: roleData.id });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update Role</DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col gap-2">
              <Label htmlFor="roleName" required>
                Role Name
              </Label>
              <Input
                id="roleName"
                type="text"
                {...register('name', {
                  required: 'Role Name is required.',
                  minLength: {
                    value: 1,
                    message: 'Role Name must be at least 1 character.',
                  },
                  pattern: {
                    value: /^[a-zA-Z\s]+$/, // Allows alphabets and spaces
                    message: 'Role Name can only contain alphabets and spaces.',
                  },
                })}
                placeholder="Role name"
                disabled={isLoading}
              />
              {errors.name && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="roleStatus" required>
                Status
              </Label>
              <Select
                value={currentStatus}
                onValueChange={(value) =>
                  setValue('status', value, {
                    shouldDirty: true,
                    shouldValidate: true,
                  })
                }
                disabled={isLoading}
              >
                <SelectTrigger id="roleStatus" className="w-[180px]">
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                </SelectContent>
              </Select>
              {errors.status && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.status.message}
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <DialogClose asChild>
              <Button type="button" variant="outline" disabled={isLoading} className="min-w-[74px]">
                Close
              </Button>
            </DialogClose>
            <Button type="submit" disabled={isLoading || !isValid || !isDirty} className="min-w-[74px]">
              {isLoading ? 'Updating...' : 'Update'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default EditRoleFormModal;
