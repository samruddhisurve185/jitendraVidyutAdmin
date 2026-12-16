import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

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
  const message =
    error.response?.data?.message ||
    error.response?.data?.error ||
    error.message ||
    fallback;
  toast.custom(
    () => (
      <Alert variant="mono" icon="error" className="w-80">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION, duration: 5000 },
  );
};

export const useGetGalleryCategories = ({
  page = 1,
  limit = 10,
  searchQuery = '',
} = {}) =>
  useQuery({
    queryKey: ['gallerycategories', page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });
      const { data } = await axiosInstance.get(
        `/gallery-category?${params.toString()}`,
      );
      return data;
    },
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const useCreateGalleryCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createGalleryCategory'],
    mutationFn: async (categoryData) => {
      const { data } = await axiosInstance.post('/gallery-category/add', {
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Gallery category added successfully!');
      queryClient.invalidateQueries({ queryKey: ['gallerycategories'] });
    },
    onError: (error) => showError(error, 'Failed to add gallery category'),
  });
};

export const useUpdateGalleryCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateGalleryCategory'],
    mutationFn: async (categoryData) => {
      const { data } = await axiosInstance.post('/gallery-category/update', {
        id: categoryData.id,
        name: categoryData.name,
        sequence: Number(categoryData.sequence),
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Gallery category updated successfully!');
      queryClient.invalidateQueries({ queryKey: ['gallerycategories'] });
    },
    onError: (error) => showError(error, 'Failed to update gallery category'),
  });
};

export const useDeleteGalleryCategory = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteGalleryCategory'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/gallery-category/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Gallery category deleted successfully!');
      queryClient.invalidateQueries({ queryKey: ['gallerycategories'] });
    },
    onError: (error) => showError(error, 'Failed to delete gallery category'),
  });
};
