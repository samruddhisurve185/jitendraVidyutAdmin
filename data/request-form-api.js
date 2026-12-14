import { Alert, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { TOASTER_POSITION } from "@/config/settings.config";
import { axiosInstance } from "@/lib/utils";
import { RiErrorWarningFill, RiCheckboxCircleFill } from "@remixicon/react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

// Get work profiles for dropdown
export const useGetWorkProfiles = () => {
  return useQuery({
    queryKey: ["workProfiles"],
    queryFn: async () => {
      const response = await axiosInstance.get("/requestForm");
      return response.data;
    },
    retry: 1,
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};

// Get form for specific work profile
export const useGetRequestForm = (workProfileId) => {
  return useQuery({
    queryKey: ["requestForm", workProfileId],
    queryFn: async () => {
      const response = await axiosInstance.get(`/requestForm/add/${workProfileId}`);
      return response.data;
    },
    enabled: !!workProfileId, // Only run if workProfileId exists
    retry: 1,
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};

// Add new request form
export const useAddRequestForm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["addRequestForm"],
    mutationFn: async (formData) => {
      const response = await axiosInstance.post("/requestForm/add", formData);
      return response.data;
    },
    onSuccess: (data, variables) => {
      const successMessage = data?.message || "Form created successfully!";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>{successMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
      // Invalidate queries for the specific work profile
      if (variables.workProfileId) {
        queryClient.invalidateQueries({ queryKey: ["requestForm", variables.workProfileId] });
      }
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};

// Delete request form
export const useUpdateRequestForm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["updateRequestForm"],
    mutationFn: async (formData) => {
      const response = await axiosInstance.post("/requestForm/update", formData);
      return response.data;
    },
    onSuccess: (data, variables) => {
      const successMessage = data?.message || "Form updated successfully!";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>{successMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
      // Invalidate queries for the specific work profile
      if (variables.workProfileId) {
        queryClient.invalidateQueries({ queryKey: ["requestForm", variables.workProfileId] });
      }
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};

export const useDeleteRequestForm = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ["deleteRequestForm"],
    mutationFn: async (formId) => {
      const response = await axiosInstance.delete("/requestForm/delete", {
        data: { id: formId }
      });
      return response.data;
    },
    onSuccess: (data, variables) => {
      const successMessage = data?.message || "Form deleted successfully!";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>{successMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
      // Invalidate all request form queries
      queryClient.invalidateQueries({ queryKey: ["requestForm"] });
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};
