import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { TOASTER_POSITION } from "@/config/settings.config";
import { axiosInstance } from "@/lib/utils";
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from 'sonner';

// Hook to fetch permissions
export const useGetPermissions = () => {
  return useQuery({
    queryKey: ["permissions"],
    queryFn: async () => {
      const response = await axiosInstance.get("/permission");
      return response.data;
    },
  });
};

// Hook to add a new permission
export const useAddPermission = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["addPermission"],
    
    mutationFn: async (permissionData) => {
      const response = await axiosInstance.post("/permission/add", permissionData);
      return response.data;
    },

    onSuccess: (data, variables) => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Permission Added Successfully!</AlertTitle>
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
        },
      );
      queryClient.invalidateQueries({ queryKey: ["permissions"] });
    },
    
    onError: (error, variables) => {
      console.error('Failed to add permission:', error);
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive"  className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
            <AlertDescription className="mt-1">{errorMessage}</AlertDescription>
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