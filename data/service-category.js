'use client';

import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const uploadCategoryImage = async (file) => {
  if (!file) return '';

  const { data } = await axiosInstance.post('/get-presigned-url', {
    fileName: file.name,
    fileType: file.type,
    folder: 'servicecategories',
  });

  await axios.put(data.presignedUrl, file, {
    headers: { 'Content-Type': file.type },
  });

  return data.key;
};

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
    refetchOnWindowFocus: false,
  });

export const useCreateServiceCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createServiceCategory'],
    mutationFn: async (categoryData) => {
      const imageKey = await uploadCategoryImage(categoryData.image);
      const { data } = await axiosInstance.post('/service-category/add', {
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
        status: categoryData.status === 'active',
        imageKey,
        imageAlt: categoryData.imageAlt || '',
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Service category added successfully!');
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
      const imageKey = await uploadCategoryImage(categoryData.image);
      const { data } = await axiosInstance.post('/service-category/update', {
        id: categoryData.id,
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
        status: categoryData.status === 'active',
        imageKey,
        imageAlt: categoryData.imageAlt || '',
        removeImage:
          categoryData.removeImage === true ||
          categoryData.removeImage === 'true',
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Service category updated successfully!');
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
      showSuccess('Service category deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['servicecategories'] });
    },
    onError: (error) => showError(error, 'Failed to delete service category'),
  });
};
