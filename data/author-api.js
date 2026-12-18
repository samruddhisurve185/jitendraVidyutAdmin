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

export const useGetAuthors = ({ page = 1, limit = 10, searchQuery = '' }) => {
  return useQuery({
    queryKey: ['authors', page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      const response = await axiosInstance.get(`/author?${params.toString()}`);
      return response.data;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
};

export const useCreateAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createAuthor'],
    mutationFn: async (authorData) => {
      const imageKey = await uploadFile(authorData.image, 'master/authors');

      const response = await axiosInstance.post('/author/add', {
        salutation: authorData.salutation || '',
        name: authorData.name,
        bio: authorData.bio || '',
        designation: authorData.designation || '',
        imageKey,
        imageAlt: createImageAlt(authorData.imageAlt, authorData.name),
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
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
    onError: (error) => {
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              {getErrorMessage(error, 'Failed to add author')}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};

export const useUpdateAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateAuthor'],
    mutationFn: async (authorData) => {
      const imageKey = await uploadFile(authorData.image, 'master/authors');

      const response = await axiosInstance.post('/author/update', {
        id: authorData.id,
        salutation: authorData.salutation || '',
        name: authorData.name,
        bio: authorData.bio || '',
        designation: authorData.designation || '',
        imageKey,
        imageAlt: createImageAlt(authorData.imageAlt, authorData.name),
        removeImage: authorData.removeImage === 'true',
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
            <AlertTitle>Updated Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
    onError: (error) => {
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              {getErrorMessage(error, 'Failed to update author')}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};

export const useDeleteAuthor = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteAuthor'],
    mutationFn: async (authorId) => {
      const response = await axiosInstance.delete('/author/delete', {
        data: { id: authorId },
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
            <AlertTitle>Deleted Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['authors'] });
    },
    onError: (error) => {
      toast.custom(
        () => (
          <Alert variant="mono" icon="error" className="w-80">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              {getErrorMessage(error, 'Failed to delete author')}
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION, duration: 5000 },
      );
    },
  });
};
