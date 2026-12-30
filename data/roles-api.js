import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { TOASTER_POSITION } from "@/config/settings.config";
import { axiosInstance } from "@/lib/utils";
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from 'sonner';

// hook to fetch roles
export const useViewRoles = ({ page = 1, limit = 10, searchQuery, panelAccessFlag = [], statusFilters = [] }) => {
  // console.log({ page, limit, searchQuery, panelAccessFlag, statusFilters });

  return useQuery({
    queryKey: ["viewRoles", page, limit, searchQuery, panelAccessFlag, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          const apiStatus = status.toLowerCase() === "active" ? true : false
          params.append("status", apiStatus)
        })
      }
      if (panelAccessFlag.length > 0) {
        panelAccessFlag.forEach((flag) => {
          const apiFlag = flag.toLowerCase() === "yes" ? true : false
          params.append("panelAccessFlag", apiFlag)
        })
      }

      const response = await axiosInstance.get(`/role?${params.toString()}`);
      return response.data;
    },
  });
};

// hook to view and update roles
export const useViewUpdateRoles = (roleId) => {
  return useQuery({
    queryKey: ["viewUpdateRoles", roleId],
    queryFn: async () => {
      let url = `/role/update/${roleId}`;
      const response = await axiosInstance.get(url);
      return response.data;
    },
    enabled: !!roleId,
  });
};

// hook to delete a role
export const useDeleteRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["deleteRole"],
    mutationFn: async (roleId) => {
      const response = await axiosInstance.delete(`/role/delete`, { data: { id: roleId } });
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message}</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );
      queryClient.invalidateQueries({ queryKey: ["viewUpdateRoles"] });
      queryClient.invalidateQueries({ queryKey: ["viewRoles"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error, variables) => {
      // 'variables' here is the roleId that was attempted to be deleted
      console.error(`Failed to delete role with ID ${variables}:`, error);
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
            {/* <AlertDescription className="mt-1">{errorMessage}</AlertDescription> */}
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
          duration: 5000,
        },
      );
    },
  });
};

// hook to create a new role
export const useCreateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["createRole"],
    mutationFn: async (roleData) => {
      const response = await axiosInstance.post("/role/add", roleData);
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["viewRoles"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
  })
}

// hook to update a role
export const useUpdateRole = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["updateRole"],
    mutationFn: async (roleData) => {
      // Validate required fields
      if (!roleData || !roleData.id || !roleData.name) {
        throw new Error("Role ID and name are required");
      }

      // Validate role data structure
      if (typeof roleData !== 'object') {
        throw new Error("Invalid role data format");
      }

      const response = await axiosInstance.post("/role/update", roleData);
      return response.data;
    },
    onSuccess: (data, variables) => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data?.message || 'Updated Successfully'}</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );

      queryClient.invalidateQueries({ queryKey: ["viewUpdateRoles"] });
      queryClient.invalidateQueries({ queryKey: ["viewRoles"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    },
    onError: (error, variables) => {
      // console.error('Failed to update role:', error);
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        () => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              {errorMessage}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["viewUpdateRoles"] });
      queryClient.invalidateQueries({ queryKey: ["viewRoles"] });
      queryClient.invalidateQueries({ queryKey: ["roles"] });
    }
  })
};

// hook to view roles on add page
export const useViewAddRoles = () => {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: ["viewAddRoles"],
    queryFn: async () => {
      const response = await axiosInstance.get("/role/add");
      return response.data;
    },
    onSuccess: (data) => {
      queryClient.setQueryData(["viewAddRoles"], data);
    }
  })
}
