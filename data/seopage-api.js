import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"

/**
 * Hook to fetch SEO pages with pagination and search
 * Handles Active/Inactive status filters (converts to true/false for API)
 */

export const useGetSeoPages = ({ page = 1, limit = 10, searchQuery = "", statusFilters = [] }) => {
  return useQuery({
    queryKey: ["seo-pages", page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery && { search: searchQuery }),
      })

      // Convert Active/Inactive to true/false for API
      if (statusFilters.length > 0) {
        statusFilters.forEach(status => {
          const apiStatus = status === "active" ? "true" : "false"
          params.append("status", apiStatus)
        })
      }

      console.log('Fetching SEO pages with params:', params.toString()) // Log request params

      try {
        const response = await axiosInstance.get(`/seopage?${params.toString()}`)
        console.log('API Response:', response.data) // Log full response
        return response.data
      } catch (error) {
        console.error('API Error:', error) // Log any errors
        throw error
      }
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  })
}
/**
 * Hook to create a new SEO page
 * Handles status conversion (Active -> true, Inactive -> false)
 */
export const useCreateSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["createSeoPage"],
    mutationFn: async (seoData) => {
      const apiData = {
        name: seoData.name,
        status: seoData.status === "active" 
      }

      const response = await axiosInstance.post("/seopage/add", apiData)
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Added Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["seo-pages"] })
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
/**
 * Hook to update an existing SEO page
 * Handles status conversion (Active -> true, Inactive -> false)
 */
export const useUpdateSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["updateSeoPage"],
    mutationFn: async (seoData) => {
      const apiData = {
        id: seoData.id,
        name: seoData.name,
        status: seoData.status === "active" // Convert Active -> true, Inactive -> false
      }

      const response = await axiosInstance.post("/seopage/update", apiData)
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Updated Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["seo-pages"] })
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
/**
 * Hook to delete a SEO page (soft delete)
 */
export const useDeleteSeoPage = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationKey: ["deleteSeoPage"],
    mutationFn: async (seoPageId) => {
      const response = await axiosInstance.delete("/seopage/delete", {
        data: { id: seoPageId }
      })
      return response.data
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success"  className="w-80">
            <AlertIcon><RiCheckboxCircleFill /></AlertIcon>
            <AlertTitle>Deleted Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION }
      )
      queryClient.invalidateQueries({ queryKey: ["seo-pages"] })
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