'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useUpdateRole, useViewUpdateRoles } from '@/data/roles-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { CircleAlert } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { useNotFound } from '@/hooks/use-not-found';
import { usePermission } from '@/hooks/use-permission';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from '@/components/ui/breadcrumb';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Container } from '@/components/common/container';
import { NotFoundState } from '@/components/common/not-found-state';
import { PermissionGuard } from '@/components/common/permission-guard';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';

const RoleManagementSchema = z.object({
  id: z.string().min(1, { message: 'Role ID is required' }),
  name: z
    .string()
    .trim()
    .min(2, { message: 'Role Name must be at least 2 characters' })
    .max(50, { message: 'Role Name must be less than 50 characters' }),
  status: z.boolean().optional(),
  panelAccessFlag: z.boolean().optional(),
  permissions: z.array(z.string()).optional(),
});

const EditRolePage = () => {
  const [permissionModules, setPermissionModules] = useState({});
  const [showSelectAllConfirmModal, setShowSelectAllConfirmModal] =
    useState(false);

  const router = useRouter();
  const { id: roleId } = useParams();

  const { notFound, triggerNotFound } = useNotFound();

  const {
    data,
    isLoading: isRolesLoading,
    error: fetchError,
  } = useViewUpdateRoles(roleId);
  const { mutateAsync: updateRoleMutate, isLoading: isUpdating } =
    useUpdateRole();
  const { permissions } = usePermission();
  const canUpdate = permissions.includes('update-usermanagement-roles');

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    mode: 'onChange',
    defaultValues: {
      name: '',
      status: true,
      panelAccessFlag: false,
      permissions: [],
    },
    resolver: zodResolver(RoleManagementSchema),
  });

  useEffect(() => {
    if (!roleId) {
      router.replace('/roles');
      return;
    }

    if (data) {
      setValue('name', data.data.name, { shouldValidate: true });
      setValue('status', data.data.status);
      setValue('panelAccessFlag', data.data.panelAccessFlag);
      setValue('permissions', data.data.permissions || []);
      setValue('id', data.data._id);
      setPermissionModules(data?.permissions || {});
    }

    if (fetchError) {
      const msg =
        'This role does not exist or has been removed' ||
        fetchError?.response?.data?.message ||
        'Role not found';
      triggerNotFound(msg);
    }
  }, [data, fetchError, roleId, router, setValue, triggerNotFound]);

  // ─── Permission helpers ───────────────────────────────────────────────────
  const togglePermission = (moduleName, groupName, permValue) => {
    const permSet = new Set([...watch('permissions')]);
    const viewValue = `view-${groupName}`;
    const nonViewValues = ['add', 'update', 'delete'].map(
      (a) => `${a}-${groupName}`,
    );
    const isChecking = !permSet.has(permValue);
    if (isChecking) {
      permSet.add(permValue);
      if (nonViewValues.includes(permValue)) permSet.add(viewValue);
    } else {
      permSet.delete(permValue);
      if (permValue === viewValue)
        nonViewValues.forEach((v) => permSet.delete(v));
    }
    setValue('permissions', Array.from(permSet), {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const toggleGroupAll = (moduleName, groupName) => {
    const perms = permissionModules[moduleName][groupName];
    const all = ['view', 'add', 'update', 'delete'].map(
      (a) => `${a}-${perms.slug}`,
    );
    const current = new Set(watch('permissions'));
    const allSelected = all.every((p) => current.has(p));
    setValue(
      'permissions',
      allSelected
        ? Array.from(current).filter((p) => !all.includes(p))
        : Array.from(new Set([...current, ...all])),
      { shouldDirty: true, shouldValidate: true },
    );
  };

  const isGroupAllSelected = (moduleName, groupName) => {
    const current = watch('permissions');
    if (!current || !permissionModules[moduleName]?.[groupName]) return false;
    const perms = permissionModules[moduleName][groupName];
    const all = ['view', 'add', 'update', 'delete'].map(
      (a) => `${a}-${perms.slug}`,
    );
    return all.every((p) => current.includes(p));
  };

  const getAllPermissionValues = () => {
    const allPerms = [];
    for (const moduleName in permissionModules) {
      for (const groupName in permissionModules[moduleName]) {
        const perms = permissionModules[moduleName][groupName];
        if (!perms?.slug) continue;
        ['view', 'add', 'update', 'delete'].forEach((a) => {
          allPerms.push(`${a}-${perms.slug}`);
        });
      }
    }
    return allPerms;
  };

  const isAllSelected = () => {
    const current = watch('permissions') || [];
    const allPerms = getAllPermissionValues();
    if (!watch('panelAccessFlag') || allPerms.length === 0) return false;
    return allPerms.every((p) => current.includes(p));
  };

  const performToggleAll = (shouldSelectAll) => {
    setValue('permissions', shouldSelectAll ? getAllPermissionValues() : [], {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  const handleSelectAllCheckboxChange = (checked) => {
    if (checked) {
      setShowSelectAllConfirmModal(true);
    } else {
      performToggleAll(false);
    }
  };

  const handlePanelAccessChange = (checked) => {
    setValue('panelAccessFlag', checked, { shouldDirty: true });
    if (!checked) setValue('permissions', [], { shouldDirty: true });
  };

  const onSubmit = async (formData) => {
    try {
      await updateRoleMutate(formData, {
        onSuccess: () => router.push('/roles'),
      });
    } catch (_) {
      /* handled by mutation */
    }
  };

  // ─── 1. Loading ───────────────────────────────────────────────────────────
  if (isRolesLoading) {
    return (
      <Container className="flex flex-col items-center gap-2 justify-center fixed inset-0 z-50">
        <div className="text-muted-foreground font-medium text-sm">
          Loading…
        </div>
      </Container>
    );
  }

  // ─── 2. Not found (404) ─────────────────────────
  if (notFound || !data) {
    return (
      <Container>
        <NotFoundState
          title="Role Not Found"
          message={
            notFound?.message ?? 'This role does not exist or has been removed.'
          }
          backLabel="Back to Roles"
          backHref="/roles"
        />
      </Container>
    );
  }

  const isSaveDisabled = isSubmitting || isUpdating;

  return (
    <PermissionGuard
      permission="update-usermanagement-roles"
      redirectTo="/permission-error"
    >
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>Roles Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/roles">Roles</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions />
        </Toolbar>
      </Container>

      <Container>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <h3 className="text-lg font-semibold">
                Edit Details of {data.data.name}
              </h3>
            </CardHeader>

            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Role Name */}
                <div>
                  <Label htmlFor="name" className="font-medium" required>
                    Role Name
                  </Label>
                  <Input
                    id="name"
                    {...register('name')}
                    className="mt-2"
                    disabled={isSaveDisabled}
                  />
                  {errors.name && (
                    <p className="text-sm text-red-500 mt-1">
                      {errors.name.message}
                    </p>
                  )}
                </div>

                {/* Status */}
                <div>
                  <Label htmlFor="status" className="font-medium">
                    Status
                  </Label>
                  {data.userCount > 0 && (
                    <Popover>
                      <PopoverTrigger asChild>
                        <CircleAlert className="inline-block ml-2 w-3 h-3 cursor-pointer text-red-400" />
                      </PopoverTrigger>
                      <PopoverContent
                        className="w-auto p-0 max-w-1/2"
                        align="start"
                        side="top"
                      >
                        <div className="p-4">
                          <p className="text-red-500 text-xs">
                            This role is currently assigned to users and cannot
                            be marked as inactive.
                          </p>
                        </div>
                      </PopoverContent>
                    </Popover>
                  )}
                  <Select
                    value={watch('status') ? 'true' : 'false'}
                    onValueChange={(v) =>
                      setValue('status', v === 'true', { shouldDirty: true })
                    }
                    disabled={data.userCount > 0 || isSaveDisabled}
                  >
                    <SelectTrigger id="status" className="mt-2">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="true">Active</SelectItem>
                      <SelectItem value="false">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Panel Access */}
                <div className="flex items-center space-x-2 pt-6">
                  <Checkbox
                    id="panelAccess"
                    checked={watch('panelAccessFlag')}
                    onCheckedChange={handlePanelAccessChange}
                    disabled={isSaveDisabled}
                  />
                  <Label htmlFor="panelAccess" className="font-medium">
                    Has Panel Access
                  </Label>
                </div>
              </div>

              {/* Permissions */}
              {watch('panelAccessFlag') && (
                <div>
                  <div className="flex items-center gap-2.5 py-3 border-t">
                    <Checkbox
                      id="select-all-permissions"
                      checked={isAllSelected()}
                      onCheckedChange={handleSelectAllCheckboxChange}
                      size="sm"
                      disabled={isSaveDisabled}
                    />
                    <Label
                      htmlFor="select-all-permissions"
                      className="text-sm cursor-pointer"
                    >
                      Select All Permissions
                    </Label>
                  </div>
                  <h3 className="text-lg font-semibold pt-2">Permissions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 py-4">
                    {Object.entries(permissionModules).map(
                      ([moduleName, groups]) => (
                        <div
                          key={moduleName}
                          className="border p-4 rounded-lg flex flex-col gap-4"
                        >
                          <p className="text-sm border-b pb-2 capitalize font-medium">
                            {moduleName}
                          </p>
                          {Object.entries(groups).map(([groupName, perms]) => (
                            <div key={groupName}>
                              <div className="flex items-center mb-3">
                                <Checkbox
                                  id={`${perms.slug}-all`}
                                  checked={isGroupAllSelected(
                                    moduleName,
                                    groupName,
                                  )}
                                  onCheckedChange={() =>
                                    toggleGroupAll(moduleName, groupName)
                                  }
                                  disabled={isSaveDisabled}
                                />
                                <Label
                                  htmlFor={`${perms.slug}-all`}
                                  className="ml-2 capitalize text-sm cursor-pointer"
                                >
                                  {perms.displayTabName}
                                </Label>
                              </div>
                              <div className="ms-3 grid grid-cols-2 gap-2">
                                {['view', 'add', 'update', 'delete'].map(
                                  (action) => (
                                    <div
                                      key={action}
                                      className="flex items-center gap-2"
                                    >
                                      <Checkbox
                                        id={`${action}-${perms.slug}`}
                                        checked={watch('permissions').includes(
                                          `${action}-${perms.slug}`,
                                        )}
                                        onCheckedChange={() =>
                                          togglePermission(
                                            moduleName,
                                            perms.slug,
                                            `${action}-${perms.slug}`,
                                          )
                                        }
                                        disabled={isSaveDisabled}
                                      />
                                      <Label
                                        htmlFor={`${action}-${perms.slug}`}
                                        className="text-sm font-light capitalize cursor-pointer"
                                      >
                                        {action}
                                      </Label>
                                    </div>
                                  ),
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            </CardContent>

            <CardFooter className="flex justify-end gap-2 border-t py-4">
              <Button
                variant="outline"
                type="button"
                onClick={() => router.push('/roles')}
                disabled={isSaveDisabled}
              >
                Cancel
              </Button>
              {canUpdate && (
                <Button type="submit" disabled={isSaveDisabled}>
                  {isSaveDisabled && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isSaveDisabled ? 'Saving…' : 'Save Changes'}
                </Button>
              )}
            </CardFooter>
          </form>
        </Card>

        <AlertDialog
          open={showSelectAllConfirmModal}
          onOpenChange={setShowSelectAllConfirmModal}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                Are you sure you want to Select All Permissions?
              </AlertDialogTitle>
              <AlertDialogDescription>
                This action grants full access to all modules and features.
                Please proceed with caution.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => setShowSelectAllConfirmModal(false)}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  performToggleAll(true);
                  setShowSelectAllConfirmModal(false);
                }}
              >
                Confirm & Select All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Container>
    </PermissionGuard>
  );
};

export default EditRolePage;
