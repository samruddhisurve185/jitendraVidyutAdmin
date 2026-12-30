import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import axios from "axios"
import { toast } from "sonner"

/**
 * Hook to fetch Users with pagination, search, and filters
 * Handles Active/Inactive status filters (converts to true/false for API)
 * Handles Role filters (ObjectId array)
 */
export const useGetUsers = ({ page = 1, limit = 10, searchQuery = "", statusFilters = [], roleFilters = [] }) => {
  return useQuery({
    queryKey: ["users", page, limit, searchQuery, statusFilters, roleFilters],
    queryFn: async () => {
      // Build query parameters
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      })

      // Convert Active/Inactive to true/false for API
      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          const apiStatus = status === "active" ? "true" : "false"
          params.append("status", apiStatus)
        })
      }

      // Add role filters (ObjectId array)
      if (roleFilters.length > 0) {
        roleFilters.forEach((roleId) => {
          params.append("role", roleId)
        })
      }

      const response = await axiosInstance.get(`/user?${params.toString()}`)
      return response.data
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  })
}

/**
 * Hook to fetch only Roles (for dropdowns)
 * Uses the correct endpoint: /role/get
 * Returns the roles array from response.data
 */
export const useGetRoles = () => {
  return useQuery({
    queryKey: ["roles"],
    queryFn: async () => {
      const response = await axiosInstance.get("/role/get")
      return response.data.data
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
  })
}

/**
 * Hook to create a new User
 * Handles FormData for image upload and field mapping
 */
export const useCreateUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["createUser"],
    mutationFn: async (userData) => {

      let imageKey = '';

      if (userData.profileImage) {
        const file = userData.profileImage;
        const response = await axiosInstance.post('/get-presigned-url', {
          fileName: file.name,
          fileType: file.type,
          folder: 'officeuser',
        });

        const { presignedUrl, key } = response.data;

        await axios.put(presignedUrl, file, {
          headers: {
            'Content-Type': file.type,
          },
        });

        imageKey = key;
      }

      const formData = {
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phoneNumber,
        email: userData.email,
        password: userData.password,
        cpassword: userData.confirmPassword,
        roleId: userData.roleId,
        status: userData.status === "active",
        imageKey,
      };

      const response = await axiosInstance.post("/user/add", formData, {
        headers: {
          "Content-Type": "application/json",
        },
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>User Added Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      )
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred."
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      )
    },
  })
}

/**
 * Hook to update an existing User
 * Handles FormData for image upload and field mapping (no password fields)
 * IMPORTANT: Sends the selected roleId to the API
 */
export const useUpdateUser = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["updateUser"],
    mutationFn: async (userData) => {

      let imageKey = '';

      if (userData.profileImage) {
        const file = userData.profileImage;
        const response = await axiosInstance.post('/get-presigned-url', {
          fileName: file.name,
          fileType: file.type,
          folder: 'officeuser',
        });

        const { presignedUrl, key } = response.data;

        await axios.put(presignedUrl, file, {
          headers: {
            'Content-Type': file.type,
          },
        });

        imageKey = key;
      }

      const formData = {
        id: userData.id,
        firstName: userData.firstName,
        lastName: userData.lastName,
        phone: userData.phoneNumber,
        email: userData.email,
        roleId: userData.roleId,
        status: userData.status === "active",
        imageKey,
        removeImage: userData.removeImage || false,
      };

      for (const [key, value] of Object.entries(formData)) {
        console.log(`${key}: ${value}`);
      }

      const response = await axiosInstance.post("/user/update", formData, {
        headers: {
          "Content-Type": "application/json",
        },
      });
      console.log("User updated successfully:", response.data);
      return response.data;
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>User Updated Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};

/**
 * Hook to delete a User (soft delete)
 */
export const useDeleteUser = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["deleteUser"],
    mutationFn: async (userId) => {
      const response = await axiosInstance.delete("/user/delete", {
        data: { id: userId },
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>User Deleted Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      )
      queryClient.invalidateQueries({ queryKey: ["users"] })
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred."
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      )
    },
  })
}

/**
 * Utility function to manually refetch roles
 * Can be called from components when needed
 */
export const useRefetchRoles = () => {
  const queryClient = useQueryClient()

  return () => {
    // console.log("🔄 Manually refetching roles...")
    queryClient.invalidateQueries({ queryKey: ["roles"] })
  }
}

// Hook to view user permissions for editing
export const useViewUserPermissions = (userId) => {
  return useQuery({
    queryKey: ["viewUserPermissions", userId],
    queryFn: async () => {
      const response = await axiosInstance.get(`/user/permission/update/${userId}`);
      return response.data;
    },
    enabled: !!userId, // Only run query if userId exists
  });
};

// Hook to update user permissions - PATCH /user/permission/update
export const useUpdateUserPermissions = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["updateUserPermissions"],
    mutationFn: async (userData) => {
      // Validate required fields
      if (!userData || !userData.id) {
        throw new Error("User ID is required");
      }

      // Validate user data structure
      if (typeof userData !== 'object') {
        throw new Error("Invalid user data format");
      }

      const response = await axiosInstance.post("/user/permission/update", userData);
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data?.message || 'User Permissions Updated Successfully!'}</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );
      // Optimistically update the cache instead of refetching
      queryClient.setQueryData(["viewUserPermissions", variables.id], (oldData) => {
        if (oldData) {
          return {
            ...oldData,
            data: {
              ...oldData.data,
              permissions: variables.permissions
            }
          };
        }
        return oldData;
      });

      // Only invalidate the users list query
      queryClient.invalidateQueries({ queryKey: ["viewUsers"] });

    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred."
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertDescription>{errorMessage}</AlertDescription>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      )
    },
    onSettled: () => {
      // Ensure queries are invalidated even if there's an error
      // queryClient.invalidateQueries({ queryKey: ["viewUserPermissions"] });
      queryClient.invalidateQueries({ queryKey: ["viewUsers"] });
    }
  });
};
