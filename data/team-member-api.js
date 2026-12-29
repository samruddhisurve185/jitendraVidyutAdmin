'use client';

import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { uploadFile } from '@/lib/upload';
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

export const useGetTeamMemberServiceOptions = () =>
  useQuery({
    queryKey: ['team-member-service-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetTeamMembers = ({
  page = 1,
  limit = 10,
  searchQuery = '',
} = {}) => {
  return useQuery({
    queryKey: ['team-members', page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      const response = await axiosInstance.get(
        `/team-member?${params.toString()}`,
      );
      return response.data;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
};

export const useCreateTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createTeamMember'],
    mutationFn: async (memberData) => {
      const imageKey =
        typeof File !== 'undefined' && memberData.image instanceof File
          ? await uploadFile(memberData.image, 'master/team-members')
          : '';

      const response = await axiosInstance.post('/team-member/add', {
        salutation: memberData.salutation || '',
        name: memberData.name,
        email: memberData.email,
        phone: memberData.phone,
        designation: memberData.designation,
        department: memberData.department || '',
        enrollNumber: memberData.enrollNumber || '',
        customField: memberData.customField || '',
        services: Array.isArray(memberData.services)
          ? memberData.services
          : [],
        bio: memberData.bio || '',
        linkedinLink: memberData.linkedinLink || '',
        othersocialMediaLink1: memberData.othersocialMediaLink1 || '',
        othersocialMediaLink2: memberData.othersocialMediaLink2 || '',
        sequence: Number(memberData.sequence),
        imageKey,
        imageAlt: createImageAlt(memberData.imageAlt, memberData.name),
      });

      return response.data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    },
    onError: (error) => showError(error, 'Failed to add team member'),
  });
};

export const useUpdateTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateTeamMember'],
    mutationFn: async (memberData) => {
      const imageKey =
        typeof File !== 'undefined' && memberData.image instanceof File
          ? await uploadFile(memberData.image, 'master/team-members')
          : '';

      const response = await axiosInstance.post('/team-member/update', {
        id: memberData.id,
        salutation: memberData.salutation || '',
        name: memberData.name,
        email: memberData.email,
        phone: memberData.phone,
        designation: memberData.designation,
        department: memberData.department || '',
        enrollNumber: memberData.enrollNumber || '',
        customField: memberData.customField || '',
        services: Array.isArray(memberData.services)
          ? memberData.services
          : [],
        bio: memberData.bio || '',
        linkedinLink: memberData.linkedinLink || '',
        othersocialMediaLink1: memberData.othersocialMediaLink1 || '',
        othersocialMediaLink2: memberData.othersocialMediaLink2 || '',
        sequence: Number(memberData.sequence),
        imageKey,
        imageAlt: createImageAlt(memberData.imageAlt, memberData.name),
        removeImage:
          memberData.removeImage === 'true' || memberData.removeImage === true,
      });

      return response.data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    },
    onError: (error) => showError(error, 'Failed to update team member'),
  });
};

export const useDeleteTeamMember = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteTeamMember'],
    mutationFn: async (memberId) => {
      const response = await axiosInstance.delete('/team-member/delete', {
        data: { id: memberId },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: ['team-members'] });
    },
    onError: (error) => showError(error, 'Failed to delete team member'),
  });
};
