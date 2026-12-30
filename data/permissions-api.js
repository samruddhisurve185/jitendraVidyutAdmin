import { Alert, AlertDescription, AlertIcon, AlertTitle } from "@/components/ui/alert"
import { TOASTER_POSITION } from "@/config/settings.config"
import { axiosInstance } from "@/lib/utils"
import { RiCheckboxCircleFill, RiErrorWarningFill } from "@remixicon/react"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { toast } from "sonner"


 
export const useGetPermissions = ({ page = 1, limit = 10, searchQuery = "" }) => {

  return useQuery({
    queryKey: ["permissions", page, limit, searchQuery],
    queryFn: async () => {
      // console.log(" Fetching permissions from API...")

      // Build query parameters
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}), // Changed from 'query' to 'search'
      })

      // console.log(" API Request URL:", `/permission?${params.toString()}`)

      const response = await axiosInstance.get(`/permission?${params.toString()}`)

      // console.log("Permissions API Response:", response.data)
      // console.log(" Total permissions:", response.data?.pagination?.total || 0)

      return response.data
    },
    staleTime: Number.POSITIVE_INFINITY, // Data stays fresh indefinitely
    gcTime: 1000 * 60 * 60, // 60 minutes garbage collection
    refetchOnWindowFocus: false, // Don't refetch on window focus
    refetchOnReconnect: false, // Don't refetch on reconnect
    retry: 1, // Retry failed requests once
  })
}
/**
 * Hook to create a new permission
 * Handles form data mapping and success/error notifications
 */
export const useCreatePermission = () => {
  const queryClient = useQueryClient()
  // console.log("useCreatePermission hook initialized")

  return useMutation({
    mutationKey: ["createPermission"],

    mutationFn: async (permissionData) => {

      // Map form fields to API fields
      const apiData = {
        displayTabName: permissionData.displayTabName, // display -> displayTabName
        panelName: permissionData.panelName, // panelName -> panelName
      }

      const response = await axiosInstance.post("/permission/add", apiData)

      console.log(" Permission created successfully:", response.data)
      return response.data
    },

    onSuccess: (data, variables) => {

      // Show success toast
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
      )

      // Invalidate and refetch permissions list
      queryClient.invalidateQueries({ queryKey: ["permissions"] })
    },

    onError: (error, variables) => {
     

      const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred."
      console.error("Error message:", errorMessage)

      // Show error toast
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive"  className="w-80">
              <RiErrorWarningFill />
            {/* <AlertDescription className="mt-1">{errorMessage}</AlertDescription> */}
          </Alert>
        ),
        {
          position: TOASTER_POSITION,
          duration: 5000,
        },
      )
    },
  })
}
