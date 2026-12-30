'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateRole, useViewAddRoles } from '@/data/roles-api';
import { zodResolver } from '@hookform/resolvers/zod';
import {
  RiCheckboxCircleFill,
  RiErrorWarningFill,
  RiInformationFill,
} from '@remixicon/react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { TOASTER_POSITION } from '@/config/settings.config';
import { transformApiDataToPermissions } from '@/lib/helpers';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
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
  CardFooter,
  CardHeader,
  CardHeading,
  CardTable,
} from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Container } from '@/components/common/container';
import { PermissionGuard } from '@/components/common/permission-guard';
import {
  Toolbar,
  ToolbarActions,
  ToolbarHeading,
  ToolbarTitle,
} from '@/components/common/toolbar';

// Helper to generate an empty state structure from the API-derived permissions structure
const createEmptyPermissionsState = (structure) => {
  const initialState = {};
  if (!structure) return initialState;

  for (const moduleName in structure) {
    initialState[moduleName] = {};
    for (const groupName in structure[moduleName]) {
      initialState[moduleName][groupName] = [];
    }
  }
  return initialState;
};

const RoleManagementSchema = z.object({
  roleName: z
    .string()
    .trim()
    .min(2, { message: 'Role Name must be at least 2 characters' })
    .max(50, { message: 'Role Name must be less than 50 characters' })
    .regex(/^[a-zA-Z\s]+$/, {
      message: 'Role Name can only contain alphabets and spaces',
    }),
  roleStatus: z.enum(['active', 'inactive'], {
    required_error: 'Role Status is required',
  }),
  panelAccessFlag: z.boolean().default(false),
});

const AddRole = () => {
  const router = useRouter();
  const {
    data: permissionsApiData,
    isLoading: isLoadingPermissions,
    refetch: refetchPermissions,
  } = useViewAddRoles();
  const {
    mutate: createRole,
    isLoading: isLoadingCreateRole,
    isPending: isMutating,
  } = useCreateRole();

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
    reset,
  } = useForm({
    mode: 'onTouched',
    defaultValues: {
      roleName: '',
      roleStatus: 'active',
      panelAccessFlag: false,
    },
    resolver: zodResolver(RoleManagementSchema),
  });

  const [permissionsStructure, setPermissionsStructure] = useState({});
  const [selected, setSelected] = useState({});
  const [showSelectAllConfirmModal, setShowSelectAllConfirmModal] =
    useState(false);
  const [
    isSelectAllCheckboxVisualChecked,
    setIsSelectAllCheckboxVisualChecked,
  ] = useState(false);

  const newRoleStatus = watch('roleStatus');
  const panelAccessFlag = watch('panelAccessFlag');

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canAdd = permissions.includes('add-usermanagement-roles');

  useEffect(() => {
    refetchPermissions();
  }, []);

  // Effect to populate permissions structure from API data
  useEffect(() => {
    if (permissionsApiData) {
      const structuredData = transformApiDataToPermissions(
        permissionsApiData?.permissions,
      );
      setPermissionsStructure(structuredData);
      setSelected(createEmptyPermissionsState(structuredData));
    }
  }, [permissionsApiData]);

  // Effect to clear permissions when panel access is denied
  useEffect(() => {
    if (!panelAccessFlag) {
      // Corrected: Clear when access is denied (false)
      setSelected(createEmptyPermissionsState(permissionsStructure));
      setIsSelectAllCheckboxVisualChecked(false);
    }
  }, [panelAccessFlag, permissionsStructure]);

  // --- PERMISSION LOGIC ---
  const isGroupAllSelected = (moduleName, groupName) => {
    if (!permissionsStructure[moduleName]?.[groupName]) return false;
    return (
      selected[moduleName]?.[groupName]?.length ===
      permissionsStructure[moduleName][groupName].length
    );
  };

  const isModuleAllSelected = (moduleName) => {
    if (!permissionsStructure[moduleName]) return false;
    return Object.keys(permissionsStructure[moduleName]).every((groupName) =>
      isGroupAllSelected(moduleName, groupName),
    );
  };

  const isAllSelected = () => {
    // Corrected: Should be false if panel access is denied
    if (!panelAccessFlag || Object.keys(permissionsStructure).length === 0) {
      return false;
    }
    return Object.keys(permissionsStructure).every(isModuleAllSelected);
  };

  // Update master checkbox state whenever 'selected' or 'panelAccessFlag' changes
  useEffect(() => {
    setIsSelectAllCheckboxVisualChecked(isAllSelected());
  }, [selected, panelAccessFlag]);

  // const togglePermission = (moduleName, groupName, permValue) => {
  //   setSelected((prev) => {
  //     const newSelectedGroup = new Set(prev[moduleName]?.[groupName] || []);
  //     if (newSelectedGroup.has(permValue)) {
  //       newSelectedGroup.delete(permValue);
  //     } else {
  //       newSelectedGroup.add(permValue);
  //     }
  //     return {
  //       ...prev,
  //       [moduleName]: {
  //         ...prev[moduleName],
  //         [groupName]: Array.from(newSelectedGroup),
  //       },
  //     };
  //   });
  // };

  const togglePermission = (moduleName, groupName, permValue) => {
    console.log("Toggling permission:", { moduleName, groupName, permValue })

    setSelected((prev) => {
      const newSelectedGroup = new Set(prev[moduleName]?.[groupName] || [])
      const allPermsInGroup = permissionsStructure[moduleName]?.[groupName] || []

      const viewPerm = allPermsInGroup.find((p) => p.value.startsWith("view-"))
      const nonViewPerms = allPermsInGroup
        .filter((p) => !p.value.startsWith("view-"))
        .map((p) => p.value)

      const isChecking = !newSelectedGroup.has(permValue)

      if (isChecking) {
        newSelectedGroup.add(permValue)

        // Rule: If add/update/delete is checked → also check view
        if (nonViewPerms.includes(permValue) && viewPerm) {
          newSelectedGroup.add(viewPerm.value)
        }
      } else {
        newSelectedGroup.delete(permValue)

        // Rule: If view is unchecked → also uncheck add, update, delete
        if (viewPerm && permValue === viewPerm.value) {
          nonViewPerms.forEach((v) => newSelectedGroup.delete(v))
        }
      }

      const newState = {
        ...prev,
        [moduleName]: {
          ...prev[moduleName],
          [groupName]: Array.from(newSelectedGroup),
        },
      }

      console.log("New selected state after toggle:", newState)
      return newState
    })
  }

  const toggleGroupAll = (moduleName, groupName) => {
    const allPermissionsInGroup = permissionsStructure[moduleName][
      groupName
    ].map((p) => p.value);
    const isAllCurrentlySelected = isGroupAllSelected(moduleName, groupName);

    setSelected((prev) => ({
      ...prev,
      [moduleName]: {
        ...prev[moduleName],
        [groupName]: isAllCurrentlySelected ? [] : allPermissionsInGroup,
      },
    }));
  };

  const performToggleAll = (shouldSelectAll) => {
    if (shouldSelectAll) {
      const allSelected = {};
      for (const moduleName in permissionsStructure) {
        allSelected[moduleName] = {};
        for (const groupName in permissionsStructure[moduleName]) {
          allSelected[moduleName][groupName] = permissionsStructure[moduleName][
            groupName
          ].map((p) => p.value);
        }
      }
      setSelected(allSelected);
    } else {
      setSelected(createEmptyPermissionsState(permissionsStructure));
    }
    setIsSelectAllCheckboxVisualChecked(shouldSelectAll);
  };

  const handleSelectAllCheckboxChange = (checked) => {
    if (checked) {
      setIsSelectAllCheckboxVisualChecked(true);
      setShowSelectAllConfirmModal(true);
    } else {
      performToggleAll(false);
    }
  };

  // --- API & FORM HANDLING ---
  const onSubmit = (formData) => {
    const flattenedPermissions = formData.panelAccessFlag
      ? Object.values(selected).flatMap((groups) =>
        Object.values(groups).flat(),
      )
      : [];

    const roleToSubmit = {
      name: formData.roleName,
      status: formData.roleStatus === 'active' ? true : false,
      panelAccessFlag: formData.panelAccessFlag,
      permissions: flattenedPermissions,
    };

    createRole(roleToSubmit, {
      onSuccess: () => {
        toast.custom(
          () => (
            <Alert variant="mono" icon="success">
              <AlertIcon>
                <RiCheckboxCircleFill />
              </AlertIcon>
              <AlertTitle>Role Created Successfully!</AlertTitle>
            </Alert>
          ),
          { position: TOASTER_POSITION },
        );
        reset();
        setSelected(createEmptyPermissionsState(permissionsStructure));
        router.push('/roles');
      },
      onError: (err) => {
        toast.custom(
          () => (
            <Alert variant="mono" icon="destructive">
              <AlertIcon>
                <RiErrorWarningFill />
              </AlertIcon>
              <AlertTitle>
                {err?.response?.data?.message ||
                  'An unexpected error occurred.'}
              </AlertTitle>
            </Alert>
          ),
          { position: TOASTER_POSITION },
        );
      },
    });
  };

  const handleCancel = () => {
    reset();
    setSelected(createEmptyPermissionsState(permissionsStructure));
    router.push('/roles');
    // toast.custom(
    //   () => (
    //     <Alert variant="mono" icon="info">
    //       <AlertIcon>
    //         <RiInformationFill />
    //       </AlertIcon>
    //       <AlertTitle>Operation canceled. Form has been reset</AlertTitle>
    //     </Alert>
    //   ),
    //   { position: TOASTER_POSITION },
    // );
  };

  const handlePanelAccessChange = (checked) => {
    setValue('panelAccessFlag', checked, { shouldDirty: true });
    if (!checked) {
      setValue('permissions', [], { shouldDirty: true });
    }
  };

  return (
    <PermissionGuard permission="add-usermanagement-roles" redirectTo="/permission-error">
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
                  <BreadcrumbPage>Add</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>
      <Container>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <CardHeading>
                <h1 className="text-lg font-semibold">Add New Role</h1>
              </CardHeading>
            </CardHeader>
            <CardTable>
              <div className="grid gap-4 md:grid-cols-3 lg:grid-cols-4 py-4 px-4">
                {/* Role Name */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="roleName" required>
                    Role Name
                  </Label>
                  <Input
                    id="roleName"
                    type="text"
                    {...register('roleName', {
                      required: 'Role Name is required.',
                      minLength: {
                        value: 2,
                        message: 'Role Name must be at least 2 characters.',
                      },
                      pattern: {
                        value: /^[a-zA-Z\s]+$/,
                        message:
                          'Role Name can only contain alphabets and spaces.',
                      },
                    })}
                    placeholder="e.g., Administrator"
                    disabled={isMutating || isLoadingPermissions}
                  />
                  <p className="text-red-500 text-sm mt-1 min-h-[1.25rem]">
                    {errors.roleName?.message || ''}
                  </p>
                </div>

                {/* Status */}
                <div className="flex flex-col gap-2">
                  <Label htmlFor="roleStatus">Status</Label>
                  <Select
                    value={newRoleStatus}
                    disabled={isMutating || isLoadingPermissions}
                    onValueChange={(value) =>
                      setValue('roleStatus', value, { shouldValidate: true })
                    }
                  >
                    <SelectTrigger id="roleStatus">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="inactive">Inactive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Checkbox */}
                <div className="flex items-center space-x-2 justify-start">
                  <Checkbox
                    id="panelAccess"
                    onCheckedChange={handlePanelAccessChange}
                    disabled={isMutating || isLoadingPermissions}
                  />
                  <Label htmlFor="panelAccess" className="font-medium">
                    Has Panel Access
                  </Label>
                </div>
              </div>

              {panelAccessFlag && (
                <>
                  <div className="flex items-center gap-2.5 px-4 py-3 border-t">
                    <Checkbox
                      id="select-all-permissions"
                      checked={isSelectAllCheckboxVisualChecked}
                      onCheckedChange={handleSelectAllCheckboxChange}
                      size={'sm'}
                      disabled={isLoadingPermissions || isMutating}
                    />
                    <Label
                      htmlFor="select-all-permissions"
                      className="text-sm cursor-pointer"
                    >
                      Select All Permissions
                    </Label>
                  </div>
                  {isLoadingPermissions ? (
                    <div className="p-4 text-center">
                      Loading permissions...
                    </div>
                  ) : (
                    <>
                      <h3 className="text-lg font-semibold pt-4 ms-4">
                        Permissions
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
                        {Object.entries(permissionsStructure).map(
                          ([moduleName, groups]) => {
                            return (
                              <div
                                key={moduleName}
                                className="border p-4 rounded-lg flex flex-col gap-4"
                              >
                                <p className="text-sm border-b pb-2 capitalize font-medium">
                                  {moduleName}
                                </p>
                                {Object.entries(groups).map(
                                  ([groupName, permissionsList]) => (
                                    <div key={groupName}>
                                      <div className="flex items-center mb-3">
                                        <Checkbox
                                          id={`${moduleName}-${groupName}-all`}
                                          checked={isGroupAllSelected(
                                            moduleName,
                                            groupName,
                                          )}
                                          onCheckedChange={() =>
                                            toggleGroupAll(
                                              moduleName,
                                              groupName,
                                            )
                                          }
                                          className={'cursor-pointer'}
                                          disabled={isMutating}
                                        />
                                        <Label
                                          htmlFor={`${moduleName}-${groupName}-all`}
                                          className="ml-2 capitalize text-sm cursor-pointer"
                                        >
                                          {groupName}
                                        </Label>
                                      </div>
                                      <div className="ms-3 grid grid-cols-1 md:grid-cols-2 gap-2">
                                        {permissionsList.map((perm) => (
                                          <div
                                            key={perm.value}
                                            className="flex items-center gap-2"
                                          >
                                            <Checkbox
                                              id={perm.value}
                                              checked={
                                                selected[moduleName]?.[
                                                  groupName
                                                ]?.includes(perm.value) ?? false
                                              }
                                              onCheckedChange={() =>
                                                togglePermission(
                                                  moduleName,
                                                  groupName,
                                                  perm.value,
                                                )
                                              }
                                              className={'cursor-pointer'}
                                              disabled={isMutating}
                                            />
                                            <Label
                                              htmlFor={perm.value}
                                              className="text-sm font-light capitalize cursor-pointer"
                                            >
                                              {perm.label}
                                            </Label>
                                          </div>
                                        ))}
                                      </div>
                                    </div>
                                  ),
                                )}
                              </div>
                            );
                          },
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </CardTable>
            <CardFooter>
              <div className="w-full flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  disabled={isMutating}
                >
                  Cancel
                </Button>
                {canAdd && (
                  <Button type="submit" disabled={isMutating || !isValid}>
                    {isMutating && (
                      <Spinner className="mr-2 h-4 w-4 animate-spin" />
                    )}
                    {isMutating ? 'Adding...' : 'Add'}
                  </Button>
                )}
              </div>
            </CardFooter>
          </form>
        </Card>

        <AlertDialog
          open={showSelectAllConfirmModal}
          onOpenChange={(open) => {
            if (!open && !isAllSelected()) {
              setIsSelectAllCheckboxVisualChecked(false);
            }
            setShowSelectAllConfirmModal(open);
          }}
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
                onClick={() => {
                  setIsSelectAllCheckboxVisualChecked(false);
                  setShowSelectAllConfirmModal(false);
                }}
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

export default AddRole;
