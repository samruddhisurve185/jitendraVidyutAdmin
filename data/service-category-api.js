'use client';

import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { axiosInstance } from '@/lib/utils';
import { uploadFile } from '@/lib/upload';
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

export const useGetServiceCategories = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
} = {}) =>
  useQuery({
    queryKey: ['servicecategories', page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      statusFilters.forEach((status) => {
        params.append('status', String(status === 'active'));
      });

      const { data } = await axiosInstance.get(
        `/service-category?${params.toString()}`,
      );
      return data;
    },
    retry: 1,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

export const useCreateServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createServiceCategory'],
    mutationFn: async (categoryData) => {
      const imageKey = await uploadFile(
        categoryData.image,
        'master/servicecategories',
      );
      const { data } = await axiosInstance.post('/service-category/add', {
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
        status: categoryData.status === 'active',
        imageKey,
        imageAlt: createImageAlt(categoryData.imageAlt, categoryData.name),
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: ['servicecategories'] });
    },
    onError: (error) => showError(error, 'Failed to add service category'),
  });
};

export const useUpdateServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateServiceCategory'],
    mutationFn: async (categoryData) => {
      const imageKey = await uploadFile(
        categoryData.image,
        'master/servicecategories',
      );
      const { data } = await axiosInstance.post('/service-category/update', {
        id: categoryData.id,
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
        status: categoryData.status === 'active',
        imageKey,
        imageAlt: createImageAlt(categoryData.imageAlt, categoryData.name),
        removeImage:
          categoryData.removeImage === true ||
          categoryData.removeImage === 'true',
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: ['servicecategories'] });
    },
    onError: (error) => showError(error, 'Failed to update service category'),
  });
};

export const useDeleteServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteServiceCategory'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/service-category/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: ['servicecategories'] });
    },
    onError: (error) => showError(error, 'Failed to delete service category'),
  });
};
