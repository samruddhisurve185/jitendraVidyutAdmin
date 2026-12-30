'use client';

import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { uploadFile } from '@/lib/upload';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

export const SERVICE_SUBCATEGORIES_KEY = ['servicesubcategories'];
export const SERVICE_CATEGORIES_KEY = ['serviceCategories'];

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

const uploadIfFile = async (image) =>
  typeof File !== 'undefined' && image instanceof File
    ? await uploadFile(image, 'master/servicesubcategories')
    : '';

// ---------- Service categories (dropdown + filter) ----------
export const useGetServiceCategories = () =>
  useQuery({
    queryKey: SERVICE_CATEGORIES_KEY,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service-category/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
    staleTime: 0,
  });

// ---------- Service subcategories ----------
export const useGetServiceSubcategories = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
  categoryFilters = [],
} = {}) =>
  useQuery({
    queryKey: [
      ...SERVICE_SUBCATEGORIES_KEY,
      page,
      limit,
      searchQuery,
      statusFilters,
      categoryFilters,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      statusFilters.forEach((status) => {
        params.append('status', String(status === 'active'));
      });

      categoryFilters.forEach((categoryId) => {
        params.append('serviceCategoryId', categoryId);
      });

      const { data } = await axiosInstance.get(
        `/service-subcategory?${params.toString()}`,
      );
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const useCreateServiceSubcategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createServiceSubcategory'],
    mutationFn: async (subcategoryData) => {
      const imageKey = await uploadIfFile(subcategoryData.image);
      const { data } = await axiosInstance.post('/service-subcategory/add', {
        name: subcategoryData.name,
        slug: subcategoryData.slug,
        serviceCategoryId: subcategoryData.serviceCategoryId,
        status: subcategoryData.status === 'active',
        imageKey,
        imageAlt: createImageAlt(
          subcategoryData.imageAlt,
          subcategoryData.name,
        ),
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: SERVICE_SUBCATEGORIES_KEY });
    },
    onError: (error) => showError(error, 'Failed to add service subcategory'),
  });
};

export const useUpdateServiceSubcategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateServiceSubcategory'],
    mutationFn: async (subcategoryData) => {
      const imageKey = await uploadIfFile(subcategoryData.image);
      const { data } = await axiosInstance.post('/service-subcategory/update', {
        id: subcategoryData.id,
        name: subcategoryData.name,
        slug: subcategoryData.slug,
        serviceCategoryId: subcategoryData.serviceCategoryId,
        status: subcategoryData.status === 'active',
        imageKey,
        imageAlt: createImageAlt(
          subcategoryData.imageAlt,
          subcategoryData.name,
        ),
        removeImage:
          subcategoryData.removeImage === true ||
          subcategoryData.removeImage === 'true',
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: SERVICE_SUBCATEGORIES_KEY });
    },
    onError: (error) =>
      showError(error, 'Failed to update service subcategory'),
  });
};

export const useDeleteServiceSubcategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteServiceSubcategory'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete(
        '/service-subcategory/delete',
        { data: { id } },
      );
      return data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: SERVICE_SUBCATEGORIES_KEY });
    },
    onError: (error) =>
      showError(error, 'Failed to delete service subcategory'),
  });
};