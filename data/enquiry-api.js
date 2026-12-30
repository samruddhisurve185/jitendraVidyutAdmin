'use client';

import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const showSuccess = (message) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="success" className="w-80">
        <AlertIcon>
          <RiCheckboxCircleFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION },
  );
};

const showError = (error, fallback) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="error" className="w-80">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{getErrorMessage(error, fallback)}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION, duration: 5000 },
  );
};

export const useGetEnquiryServiceOptions = () =>
  useQuery({
    queryKey: ['enquiry-service-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetEnquiries = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
  duration = 'all',
} = {}) => {
  return useQuery({
    queryKey: ['enquiries', page, limit, searchQuery, statusFilters, duration],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
        ...(duration && duration !== 'all' ? { duration } : {}),
      });

      statusFilters.forEach((status) => {
        params.append('status', status);
      });

      const response = await axiosInstance.get(`/enquiry?${params.toString()}`);
      return response.data;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
};

export const useGetEnquiryById = (id) => {
  return useQuery({
    queryKey: ['enquiry', id],
    queryFn: async () => {
      const response = await axiosInstance.get(`/enquiry/${id}`);
      return response.data;
    },
    enabled: Boolean(id),
    retry: 1,
    refetchOnWindowFocus: false,
  });
};

export const useCreateEnquiry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createEnquiry'],
    mutationFn: async (enquiryData) => {
      const response = await axiosInstance.post('/enquiry/add', {
        firstName: enquiryData.firstName,
        lastName: enquiryData.lastName,
        countryCode: enquiryData.countryCode,
        phone: enquiryData.phone,
        email: enquiryData.email || '',
        serviceId: enquiryData.serviceId,
        subject: enquiryData.subject || '',
        consentFlag: true,
        message: enquiryData.message,
        adminRemark: enquiryData.adminRemark || '',
        followupdate: enquiryData.followupdate || null,
        status: enquiryData.status || 'New',
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Added successfully!');
      queryClient.invalidateQueries({ queryKey: ['enquiries'] });
    },
    onError: (error) => showError(error, 'Failed to add enquiry'),
  });
};

export const useUpdateEnquiryStatus = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateEnquiryStatus'],
    mutationFn: async (payload) => {
      const response = await axiosInstance.post('/enquiry/update-status', {
        id: payload.id,
        status: payload.status,
        followupdate: payload.followupdate || null,
        adminRemark: payload.adminRemark || '',
      });
      return response.data;
    },
    onSuccess: (_data, variables) => {
      showSuccess('Updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['enquiries'] });
      if (variables?.id) {
        queryClient.invalidateQueries({ queryKey: ['enquiry', variables.id] });
      }
    },
    onError: (error) => showError(error, 'Failed to update enquiry status'),
  });
};

export const useDeleteEnquiry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteEnquiry'],
    mutationFn: async (id) => {
      const response = await axiosInstance.delete('/enquiry/delete', {
        data: { id },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['enquiries'] });
    },
    onError: (error) => showError(error, 'Failed to delete enquiry'),
  });
};
