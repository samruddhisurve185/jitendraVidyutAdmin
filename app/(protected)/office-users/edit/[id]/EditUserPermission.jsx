
"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { RiErrorWarningFill } from "@remixicon/react"
import { toast } from "sonner"
import { useForm } from "react-hook-form"
import { Alert, AlertIcon, AlertTitle } from "@/components/ui/alert"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter, CardHeader } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Container } from "@/components/common/container"
import { useViewUserPermissions, useUpdateUserPermissions } from "@/data/user-api"
import { TOASTER_POSITION } from "@/config/settings.config"
import { Spinner } from "@/components/ui/spinners"
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"
import { Toolbar, ToolbarActions, ToolbarHeading, ToolbarTitle } from "@/components/common/toolbar"
import { useNotFound } from "@/hooks/use-not-found"
import { NotFoundState } from "@/components/common/not-found-state"


const transformUserApiDataToPermissions = (apiData = {}) => {
  const standardActions = [
    { verb: "View", slug: "view" },
    { verb: "Add", slug: "add" },
    { verb: "Update", slug: "update" },
    { verb: "Delete", slug: "delete" },
  ]

  return Object.entries(apiData).reduce((acc, [panelName, items]) => {
    console.log({ panelName, items })
    if (!acc[panelName]) {
      acc[panelName] = {}
    }

    items.forEach((item) => {
      const { displayTabName, slug: baseSlug } = item
      acc[panelName][displayTabName] = standardActions.map((action) => ({
        label: `${action.verb}`, // e.g., "View"
        value: `${action.slug}-${baseSlug}`, // e.g., "view-user-role"
      }))
    })

    return acc
  }, {})
}

const createEmptyPermissionsState = (structure) => {
  const initialState = {}
  if (!structure) return initialState

  for (const moduleName in structure) {
    initialState[moduleName] = {}
    for (const groupName in structure[moduleName]) {
      initialState[moduleName][groupName] = []
    }
  }
  return initialState
}

const EditUserPermissionsPage = () => {
  const [permissionsStructure, setPermissionsStructure] = useState({})
  const [selected, setSelected] = useState({})
  const [userData, setUserData] = useState(null)
  const [error, setError] = useState(null)
  const [showSelectAllConfirmModal, setShowSelectAllConfirmModal] = useState(false)
  const [isSelectAllCheckboxVisualChecked, setIsSelectAllCheckboxVisualChecked] = useState(false)

  const router = useRouter()
  const { id: userId } = useParams()

  const { notFound, triggerNotFound } = useNotFound();

  const { data, isLoading: isUserLoading, error: fetchError, refetch } = useViewUserPermissions(userId)
  const { mutate: updateUserPermissions, isLoading: isUpdatingUser, isPending: isMutating } = useUpdateUserPermissions()

  const {
    handleSubmit,
    setValue,
    watch,
    formState: { errors, isValid },
    reset,
  } = useForm({
    mode: "onTouched",
    defaultValues: {
      id: "",
      permissions: [],
    },
  })

  useEffect(() => {
    refetch()
  }, [])

  useEffect(() => {
    if (data) {
      // console.log("API Data received:", data)

      // Set user data
      setUserData(data.data)
      setValue("id", data.data._id)

      // Transform permissions structure 
      const structuredData = transformUserApiDataToPermissions(data?.permissions)
      // console.log("Structured permissions data:", structuredData)
      setPermissionsStructure(structuredData)

      // Initialize selected state with current user permissions - FIXED LOGIC
      const initialSelectedState = createEmptyPermissionsState(structuredData)

      // Extract current permissions from user data (not from hasPermission flags)
      const currentUserPermissions = data.data.permissions || []
      // console.log("Current user permissions from API:", currentUserPermissions)

      // Populate selected state based on actual user permissions
      Object.entries(structuredData).forEach(([moduleName, groups]) => {
        Object.entries(groups).forEach(([groupName, permissionsList]) => {
          const matchingPermissions = permissionsList.filter((perm) => currentUserPermissions.includes(perm.value))
          initialSelectedState[moduleName][groupName] = matchingPermissions.map((p) => p.value)
        })
      })

      // console.log("Initial selected state:", initialSelectedState)
      setSelected(initialSelectedState)
      setError(null)
    }

    // if (fetchError) {
    //   const errorMessage = fetchError?.response?.data?.message || "User not found"
    //   setError(errorMessage)
    //   toast.custom(
    //     () => (
    //       <Alert variant="mono" icon="destructive" close={false}>
    //         <AlertIcon>
    //           <RiErrorWarningFill />
    //         </AlertIcon>
    //         <AlertTitle>{errorMessage}</AlertTitle>
    //       </Alert>
    //     ),
    //     { position: TOASTER_POSITION },
    //   )
    //   router.replace("/office-users")
    // }

    if (fetchError) {
      const msg = 'This user does not exist or has been removed' || fetchError?.response?.data?.message || "User not found";
      triggerNotFound(msg);
    }
  }, [data, fetchError, userId, router, setValue, triggerNotFound])



  // Check if all permissions in a group are selected
  const isGroupAllSelected = (moduleName, groupName) => {
    if (!permissionsStructure[moduleName]?.[groupName]) return false
    return selected[moduleName]?.[groupName]?.length === permissionsStructure[moduleName][groupName].length
  }

  // Check if all permissions in a module are selected
  const isModuleAllSelected = (moduleName) => {
    if (!permissionsStructure[moduleName]) return false
    return Object.keys(permissionsStructure[moduleName]).every((groupName) => isGroupAllSelected(moduleName, groupName))
  }

  // Check if all permissions are selected
  const isAllSelected = () => {
    if (Object.keys(permissionsStructure).length === 0) {
      return false
    }
    return Object.keys(permissionsStructure).every(isModuleAllSelected)
  }

  // Update master checkbox state whenever 'selected' changes 
  useEffect(() => {
    setIsSelectAllCheckboxVisualChecked(isAllSelected())
  }, [selected])

  // Toggle individual permission 
  // const togglePermission = (moduleName, groupName, permValue) => {
  //   console.log("Toggling permission:", { moduleName, groupName, permValue })

  //   setSelected((prev) => {
  //     const newSelectedGroup = new Set(prev[moduleName]?.[groupName] || [])
  //     if (newSelectedGroup.has(permValue)) {
  //       newSelectedGroup.delete(permValue)
  //     } else {
  //       newSelectedGroup.add(permValue)
  //     }

  //     const newState = {
  //       ...prev,
  //       [moduleName]: {
  //         ...prev[moduleName],
  //         [groupName]: Array.from(newSelectedGroup),
  //       },
  //     }

  //     console.log("New selected state after toggle:", newState)
  //     return newState
  //   })
  // }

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

  // Toggle all permissions for a group 
  const toggleGroupAll = (moduleName, groupName) => {
    console.log("Toggling group all:", { moduleName, groupName })

    const allPermissionsInGroup = permissionsStructure[moduleName][groupName].map((p) => p.value)
    const isAllCurrentlySelected = isGroupAllSelected(moduleName, groupName)

    console.log("All permissions in group:", allPermissionsInGroup)
    console.log("Is all currently selected:", isAllCurrentlySelected)

    setSelected((prev) => ({
      ...prev,
      [moduleName]: {
        ...prev[moduleName],
        [groupName]: isAllCurrentlySelected ? [] : allPermissionsInGroup,
      },
    }))
  }

  // Perform toggle all permissions 
  const performToggleAll = (shouldSelectAll) => {
    console.log("Performing toggle all:", shouldSelectAll)

    if (shouldSelectAll) {
      const allSelected = {}
      for (const moduleName in permissionsStructure) {
        allSelected[moduleName] = {}
        for (const groupName in permissionsStructure[moduleName]) {
          allSelected[moduleName][groupName] = permissionsStructure[moduleName][groupName].map((p) => p.value)
        }
      }
      console.log("Selecting all permissions:", allSelected)
      setSelected(allSelected)
    } else {
      console.log("Clearing all permissions")
      setSelected(createEmptyPermissionsState(permissionsStructure))
    }
    setIsSelectAllCheckboxVisualChecked(shouldSelectAll)
  }

  // Handle select all checkbox change 
  const handleSelectAllCheckboxChange = (checked) => {
    console.log("Select all checkbox changed:", checked)

    if (checked) {
      setIsSelectAllCheckboxVisualChecked(true)
      setShowSelectAllConfirmModal(true)
    } else {
      performToggleAll(false)
    }
  }

  // Form submission handler - following exact same pattern as roles (NO DUPLICATE TOASTS)
  const onSubmit = (formData) => {
    console.log("Form submission started")
    console.log("Current selected state:", selected)

    // Flatten permissions array 
    const flattenedPermissions = Object.values(selected).flatMap((groups) => Object.values(groups).flat())

    console.log("Flattened permissions for submission:", flattenedPermissions)

    const userToSubmit = {
      id: formData.id,
      permissions: flattenedPermissions,
    }

    console.log("User data to submit:", userToSubmit)

    // Following exact same pattern as roles - NO duplicate toasts, API handles all toasts
    updateUserPermissions(userToSubmit, {
      onSuccess: () => {
        console.log("User permissions updated successfully")
        // Reset form and state - following roles pattern
        reset()
        setSelected(createEmptyPermissionsState(permissionsStructure))
        router.push("/office-users")
        // router.push(`/office-users/edit/${userId}`)
      },
      onError: (err) => {
        console.error("Error updating user permissions:", err)
        // Error toast is handled in API hook - no duplicate toast here
      },
    })
  }

  // Handle cancel 
  const handleCancel = () => {
    // reset()
    // setSelected(createEmptyPermissionsState(permissionsStructure))
    router.push("/office-users")
  }

  // Loading state
  if (isUserLoading) {
    return (
      <Container>
        <div className="flex items-center justify-center p-8">
          <Spinner className="mr-2 h-6 w-6" />
          <p>Loading user permissions...</p>
        </div>
      </Container>
    )
  }

  // Error state
  if (error) {
    return (
      <Container>
        <p className="p-4 text-red-500">{error}</p>
      </Container>
    )
  }

  if (notFound || !data) {
    return (
      <Container>
        <NotFoundState
          title="User Not Found"
          message={notFound?.message ?? 'This user does not exist or has been removed.'}
          backLabel="Back to Office Users"
          backHref="/office-users"
        />
      </Container>
    );
  }

  return (
    <>
      {/* Toolbar with breadcrumb - same as roles */}
      <Container className="pb-3">
        <Toolbar>
          <ToolbarHeading>
            <ToolbarTitle>User Management</ToolbarTitle>
            <Breadcrumb>
              <BreadcrumbList>
                <BreadcrumbItem>
                  <BreadcrumbLink href="/">Home</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbLink href="/office-users">Users</BreadcrumbLink>
                </BreadcrumbItem>
                <BreadcrumbSeparator />
                <BreadcrumbItem>
                  <BreadcrumbPage>Edit Permissions</BreadcrumbPage>
                </BreadcrumbItem>
              </BreadcrumbList>
            </Breadcrumb>
          </ToolbarHeading>
          <ToolbarActions></ToolbarActions>
        </Toolbar>
      </Container>

      {/* Main content */}
      <Container>
        <Card>
          <form onSubmit={handleSubmit(onSubmit)}>
            <CardHeader>
              <h3 className="text-lg font-semibold">
                Edit Permissions of {userData?.firstName} {userData?.lastName}
              </h3>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Select All Permissions - following exact same pattern as roles */}
              <div className="flex items-center gap-2.5 px-4 pb-4 border-b">
                <Checkbox
                  id="select-all-permissions"
                  checked={isSelectAllCheckboxVisualChecked}
                  onCheckedChange={handleSelectAllCheckboxChange}
                  size={"sm"}
                  disabled={isUserLoading}
                />
                <Label htmlFor="select-all-permissions" className="text-sm cursor-pointer">
                  Select All Permissions
                </Label>
              </div>

              {/* Permissions Grid - following exact same structure as roles */}
              {isUserLoading ? (
                <div className="p-4 text-center">Loading permissions...</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4">
                  {Object.entries(permissionsStructure).map(([moduleName, groups]) => {
                    return (
                      <div key={moduleName} className="border p-4 rounded-lg flex flex-col gap-4">
                        <p className="text-sm border-b pb-2 capitalize font-medium">{moduleName}</p>
                        {Object.entries(groups).map(([groupName, permissionsList]) => (
                          <div key={groupName}>
                            <div className="flex items-center mb-3">
                              <Checkbox
                                id={`${moduleName}-${groupName}-all`}
                                checked={isGroupAllSelected(moduleName, groupName)}
                                onCheckedChange={() => toggleGroupAll(moduleName, groupName)}
                                className={"cursor-pointer"}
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
                                <div key={perm.value} className="flex items-center gap-2">
                                  <Checkbox
                                    id={perm.value}
                                    checked={selected[moduleName]?.[groupName]?.includes(perm.value) ?? false}
                                    onCheckedChange={() => togglePermission(moduleName, groupName, perm.value)}
                                    className={"cursor-pointer"}
                                  />
                                  <Label htmlFor={perm.value} className="text-sm font-light cursor-pointer">
                                    {perm.label}
                                  </Label>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )
                  })}
                </div>
              )}
            </CardContent>

            {/* Footer with action buttons - exact same as roles */}
            <CardFooter className="flex justify-end gap-2 border-t py-4">
              <Button type="button" variant="outline" onClick={handleCancel} disabled={isUpdatingUser || isMutating}>
                Cancel
              </Button>
              <Button type="submit" disabled={isMutating || !isValid}>
                {isMutating && <Spinner className="mr-2 h-4 w-4 animate-spin" />}
                {isMutating ? "Saving..." : "Save Changes"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* Select All Confirmation Modal - following exact same pattern as roles */}
        <AlertDialog
          open={showSelectAllConfirmModal}
          onOpenChange={(open) => {
            if (!open && !isAllSelected()) {
              setIsSelectAllCheckboxVisualChecked(false)
            }
            setShowSelectAllConfirmModal(open)
          }}
        >
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Are you sure you want to Select All Permissions?</AlertDialogTitle>
              <AlertDialogDescription>
                This action grants full access to all modules and features for this user. Please proceed with caution.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel
                onClick={() => {
                  setIsSelectAllCheckboxVisualChecked(false)
                  setShowSelectAllConfirmModal(false)
                }}
              >
                Cancel
              </AlertDialogCancel>
              <AlertDialogAction
                onClick={() => {
                  performToggleAll(true)
                  setShowSelectAllConfirmModal(false)
                }}
              >
                Confirm & Select All
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </Container>
    </>
  )
}

export default EditUserPermissionsPage
