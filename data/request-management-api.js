import { axiosInstance } from "@/lib/utils";
import { useMutation, useQuery } from "@tanstack/react-query";

export const useGetCustomerRequests = ({ page = '1', limit = '10', searchQuery, statusFilters = [] }) => {

  return useQuery({
    queryKey: ['getCustomerRequests', { page, limit, searchQuery, statusFilters }],
    queryFn: async () => {
      const params = new URLSearchParams({
        page,
        limit,
        ...(searchQuery ? { search: searchQuery } : {}),
      })

      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          params.append("status", status);
        })
      }
      
      const response = await axiosInstance.get(`/requestFormResponse?${params.toString()}`);
      return response.data;
    },
  });
}

export const useDeleteCustomerRequest = () => {

  return useMutation({
    mutationKey: ["deleteCustomerRequest"],
    mutationFn: async (requestId) => {
      const response = await axiosInstance.delete(`/request/delete`, { data: { id: requestId } });
      return response.data;
    },
  });
}

export const useGetServiceRequestForm = (id) => {

  return useQuery({
    queryKey: ['getServiceRequestForm', id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/requestForm/add/${id}`);
      return response.data;
    },
    enabled: !!id,
  });
};

export const useAddServiceRequestForm = () => {

  return useMutation({
    mutationKey: ['addServiceRequestForm'],
    mutationFn: async (formData) => {
      const response = await axiosInstance.post(`/requestFormResponse/add`, formData);
      return response.data;
    },
  });
};
