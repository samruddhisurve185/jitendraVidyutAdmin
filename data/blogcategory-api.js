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
    folder: 'blogcategories',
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

export const useGetBlogCategories = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
} = {}) =>
  useQuery({
    queryKey: ['blogcategories', page, limit, searchQuery, statusFilters],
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
        `/blog-category?${params.toString()}`,
      );
      return data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const useCreateBlogCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createBlogCategory'],
    mutationFn: async (categoryData) => {
      const imageKey = await uploadCategoryImage(categoryData.image);
      const { data } = await axiosInstance.post('/blog-category/add', {
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
        status: categoryData.status === 'active',
        imageKey,
        imageAlt: categoryData.imageAlt || '',
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Blog category added successfully!');
      queryClient.invalidateQueries({ queryKey: ['blogcategories'] });
    },
    onError: (error) => showError(error, 'Failed to add blog category'),
  });
};

export const useUpdateBlogCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateBlogCategory'],
    mutationFn: async (categoryData) => {
      const imageKey = await uploadCategoryImage(categoryData.image);
      const { data } = await axiosInstance.post('/blog-category/update', {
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
      showSuccess('Blog category updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['blogcategories'] });
    },
    onError: (error) => showError(error, 'Failed to update blog category'),
  });
};

export const useDeleteBlogCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteBlogCategory'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/blog-category/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Blog category deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['blogcategories'] });
    },
    onError: (error) => showError(error, 'Failed to delete blog category'),
  });
};
