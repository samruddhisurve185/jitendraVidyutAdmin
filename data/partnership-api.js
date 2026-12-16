import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';

export const useGetPartneship = ({
  page = 1,
  limit = 10,
  searchQuery = '',
}) => {
  return useQuery({
    queryKey: ['partnerships', page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery && { search: searchQuery }),
      });

      // if (statusFilters.length > 0) {
      //   statusFilters.forEach((status) => {
      //     params.append("status", status === "active" ? "true" : "false")
      //   })
      // }

      const response = await axiosInstance.get(
        `/partnership?${params.toString()}`,
      );
      return response.data;
    },
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
  });
};

export const useCreatePartneship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryData) => {
      const formData = {
        name: categoryData.name,
        type: categoryData.type,
        sequence: categoryData.sequence,
        imageAlt: categoryData.imageAlt,
      };

      const payload = new FormData();

      // Send each field individually instead of JSON string
      payload.append('name', formData.name);
      payload.append('type', formData.type);
      payload.append('imageAlt', formData.imageAlt || '');
      payload.append('sequence', formData.sequence);

      if (categoryData.image) {
        payload.append('image', categoryData.image);
      }

      const response = await axiosInstance.post('/partnership/add', payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      return response.data;
    },
    onSuccess: () => {
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Added Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to add partnership';
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};

export const useUpdatePartneship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryData) => {
      // const formData = {
      //   id: categoryData.id,
      //   name: categoryData.name,
      //   sequence: categoryData.sequence,
      //   imageAlt: categoryData.imageAlt,
      //   imageKey,
      //   removeImage: categoryData.removeImage || false,
      // };

      const payload = new FormData();
      payload.append('id', categoryData.id);
      payload.append('name', categoryData.name);
      payload.append('type', categoryData.type);
      payload.append('imageAlt', categoryData.imageAlt || '');
      payload.append('sequence', categoryData.sequence);

      if (categoryData.removeImage) {
        payload.append('removeImage', 'true');
      }

      if (categoryData.image && categoryData.image instanceof File) {
        payload.append('image', categoryData.image);
      }

      const response = await axiosInstance.post(
        '/partnership/update',
        payload,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
        },
      );

      return response.data;
    },
    onSuccess: () => {
      toast.custom(
        () => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Updated Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to update partnership';
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};

export const useDeletePartneship = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (categoryId) => {
      const response = await axiosInstance.delete('/partnership/delete', {
        data: { id: categoryId },
      });
      return response.data;
    },
    onSuccess: () => {
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="success" className="w-80">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>Deleted Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['partnerships'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to delete partnership';
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errorMessage}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};
