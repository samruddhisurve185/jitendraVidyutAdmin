import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { axiosInstance } from '@/lib/utils';
import {
  Alert,
  AlertDescription,
  AlertIcon,
  AlertTitle,
} from '@/components/ui/alert';

export const useGetCareers = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
}) => {
  return useQuery({
    queryKey: ['careers', page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery && { search: searchQuery }),
      });

      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          params.append('status', status === 'active' ? 'true' : 'false');
        });
      }

      const response = await axiosInstance.get(`/career?${params.toString()}`);
      return response.data;
    },
    staleTime: Infinity,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
  });
};

export const useCreateCareer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (careerData) => {
      const response = await axiosInstance.post('/career/add', {
        name: careerData.name,
        jobType: careerData.jobType,
        opening: careerData.opening,
        experience: careerData.experience,
        location: careerData.location || '',
        workMode: careerData.workMode,
        department: careerData.department,
        shortDescription: careerData.shortDescription || '',
        description: careerData.description,
        sequence: careerData.sequence,
        status: careerData.status === 'active',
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
            <AlertTitle>Added Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['careers'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to add career';
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive" className="w-80">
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

export const useUpdateCareer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (careerData) => {

      const response = await axiosInstance.post('/career/update', {
        id: careerData.id,
        name: careerData.name,
        jobType: careerData.jobType,
        opening: careerData.opening,
        experience: careerData.experience,
        location: careerData.location || '',
        workMode: careerData.workMode,
        department: careerData.department,
        shortDescription: careerData.shortDescription || '',
        description: careerData.description,
        sequence: careerData.sequence,
        status: careerData.status === 'active',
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
            <AlertTitle>Updated Successfully!</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
      queryClient.invalidateQueries({ queryKey: ['careers'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to update career';
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive" className="w-80">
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

export const useDeleteCareer = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (careerId) => {
      const response = await axiosInstance.delete('/career/delete', {
        data: { id: careerId },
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
      queryClient.invalidateQueries({ queryKey: ['careers'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message || 'Failed to delete career';
      toast.custom(
        (t) => (
          <Alert variant="mono" icon="destructive" className="w-80">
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
