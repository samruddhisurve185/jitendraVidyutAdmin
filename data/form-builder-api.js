import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiErrorWarningFill } from "@remixicon/react"
import { useQuery } from "@tanstack/react-query"
import { toast } from "sonner"

export const useGetFormBuilderFields = () => {
  return useQuery({
    queryKey: ["formBuilderFields"],
    queryFn: async () => {
      const response = await axiosInstance.get("/dynamicform")
      return response.data
    },
    retry: 1,
    onError: (error) => {
      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred."
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error"  className="w-80">
            <AlertIcon><RiErrorWarningFill /></AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 }
      )
    },
  })
} 