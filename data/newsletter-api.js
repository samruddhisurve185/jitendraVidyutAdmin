import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export const useGetNewsletters = ({ page = 1, limit = 10, searchQuery = "" }) => {
  return useQuery({
    queryKey: ["newsletters", page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      })

      const response = await axiosInstance.get(`/newsletter?${params.toString()}`)
      return response.data
    },
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  })
}

export const useDeleteNewsletter = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newsletterId) => {
      const response = await axiosInstance.delete('/newsletter/delete', {
        data: { id: newsletterId },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Deleted Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
      queryClient.invalidateQueries({ queryKey: ['newsletters'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || error.message || 'Failed to delete newsletter';
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      );
    },
  });
};

export const useExportNewsletter = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async () => {
      const response = await axiosInstance.get('/newsletter/export', {
        responseType: 'blob' // Important for file downloads
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Excel Export Downloaded!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      );
    },
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "Failed to export newsletters"
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error"  className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      )
    }
  })
}