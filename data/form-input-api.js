import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

export const useGetFormInputs = ({ page = 1, limit = 10, searchQuery = "", statusFilters = [] }) => {
  return useQuery({
    queryKey: ["formInputs", page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      })

      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          const apiStatus = status === "active" ? "true" : "false"
          params.append("status", apiStatus)
        })
      }

      const response = await axiosInstance.get(`/inputtype?${params.toString()}`)
      return response.data
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  })
}

export const useCreateFormInput = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["createFormInput"],
    mutationFn: async (inputData) => {
      const response = await axiosInstance.post("/inputtype/add", {
        name: inputData.name,
        icon: inputData.icon,
        sequence: inputData.sequence,
        status: inputData.status === "active",
        regex: inputData.regex || ""
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Form Input added successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["formInputs"] })
    },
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

export const useUpdateFormInput = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["updateFormInput"],
    mutationFn: async (inputData) => {
      const response = await axiosInstance.post("/inputtype/update", {
        id: inputData.id,
        name: inputData.name,
        icon: inputData.icon,
        sequence: inputData.sequence,
        status: inputData.status === "active",
        regex: inputData.regex || ""
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Form Input updated successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["formInputs"] })
    },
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

export const useDeleteFormInput = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["deleteFormInput"],
    mutationFn: async (inputId) => {
      const response = await axiosInstance.delete("/inputtype/delete", {
        data: { id: inputId }
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Form Input deleted successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["formInputs"] })
    },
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