import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { uploadFile } from '@/lib/upload';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

export const GALLERIES_KEY = ['galleries'];
export const GALLERY_CATEGORIES_KEY = ['galleryCategories'];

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

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const uploadGalleryImages = async (images = []) => {
  const preparedImages = [];

  for (const item of images) {
    if (item?.removed) continue;

    const imageKey =
      typeof File !== 'undefined' && item.file instanceof File
        ? await uploadFile(item.file, 'master/galleries')
        : '';

    preparedImages.push({
      ...(item.isExisting && item.id ? { id: item.id } : {}),
      imageKey,
      imageAlt: item.imageAlt || '',
    });
  }

  return preparedImages;
};

const createGalleryPayload = async (galleryData, id) => {
  const images = await uploadGalleryImages(galleryData.images);

  return {
    ...(id && { id }),
    galleryCategoryId: galleryData.galleryCategoryId,
    images,
  };
};

// ---------- Gallery categories (dropdown + filter) ----------
// Returns a plain ARRAY: [{ _id, name }, ...]
export const useGetGalleryCategories = () =>
  useQuery({
    queryKey: GALLERY_CATEGORIES_KEY,
    queryFn: async () => {
      const { data } = await axiosInstance.get('/gallery-category/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
    retry: 1,
    staleTime: 0,
  });

// ---------- Galleries ----------
export const useGetGalleries = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  categoryFilters = [],
} = {}) =>
  useQuery({
    queryKey: [...GALLERIES_KEY, page, limit, searchQuery, categoryFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      categoryFilters.forEach((categoryId) => {
        params.append('galleryCategoryId', categoryId);
      });

      const response = await axiosInstance.get(`/gallery?${params.toString()}`);
      return response.data;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });

export const useCreateGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createGallery'],
    mutationFn: async (galleryData) => {
      const payload = await createGalleryPayload(galleryData);
      const response = await axiosInstance.post('/gallery/add', payload);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: GALLERIES_KEY });
    },
    onError: (error) =>
      showMutationToast(getErrorMessage(error, 'Failed to add gallery'), true),
  });
};

export const useUpdateGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateGallery'],
    mutationFn: async (galleryData) => {
      const payload = await createGalleryPayload(galleryData, galleryData.id);
      const response = await axiosInstance.post('/gallery/update', payload);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: GALLERIES_KEY });
    },
    onError: (error) =>
      showMutationToast(
        getErrorMessage(error, 'Failed to update gallery'),
        true,
      ),
  });
};

export const useDeleteGallery = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteGallery'],
    mutationFn: async (galleryId) => {
      const response = await axiosInstance.delete('/gallery/delete', {
        data: { id: galleryId },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: GALLERIES_KEY });
    },
    onError: (error) =>
      showMutationToast(
        getErrorMessage(error, 'Failed to delete gallery'),
        true,
      ),
  });
};