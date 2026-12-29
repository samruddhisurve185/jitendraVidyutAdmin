import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { axiosInstance } from '@/lib/utils';
import { uploadFile } from '@/lib/upload';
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

const showMutationToast = (message, isError = false) => {
  toast.custom(
    () => (
      <Alert
        variant="mono"
        icon={isError ? 'error' : 'success'}
        className="w-80"
      >
        <AlertIcon>
          {isError ? <RiErrorWarningFill /> : <RiCheckboxCircleFill />}
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION, ...(isError ? { duration: 5000 } : {}) },
  );
};


const createTestimonialPayload = async (testimonialData, id) => {
  const imageKey =
    typeof File !== 'undefined' && testimonialData.profileImage instanceof File
      ? await uploadFile(testimonialData.profileImage, 'master/testimonials')
      : '';

  return {
    ...(id && { id }),
    name: testimonialData.name,
    comment: testimonialData.comment,
    rating: testimonialData.rating,
    location: testimonialData.location || '',
    designation: testimonialData.designation || '',
    companyName: testimonialData.companyName || '',
    sequence: testimonialData.sequence,
    status: testimonialData.status === 'active',
    isGeneral: testimonialData.category === 'general',
    serviceId: null,
    fieldId:
      testimonialData.category === 'service'
        ? Array.isArray(testimonialData.fieldId)
          ? testimonialData.fieldId
          : []
        : [],
    imageKey,
    profileImageAlt: createImageAlt(
      testimonialData.imageAlt,
      testimonialData.name,
    ),
    ...(id && { removeImage: Boolean(testimonialData.removeImage) }),
  };
};

export const useGetTestimonialServiceOptions = () =>
  useQuery({
    queryKey: ['testimonial-service-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetTestimonials = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
}) => {
  return useQuery({
    queryKey: ['testimonials', page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      statusFilters.forEach((status) => {
        params.append('status', status === 'active' ? 'true' : 'false');
      });

      const response = await axiosInstance.get(
        `/testimonial?${params.toString()}`,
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

export const useCreateTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createTestimonial'],
    mutationFn: async (testimonialData) => {
      const payload = await createTestimonialPayload(testimonialData);
      const response = await axiosInstance.post('/testimonial/add', payload, {
        headers: { 'Content-Type': 'application/json' },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to add testimonial',
        true,
      );
    },
  });
};

export const useUpdateTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateTestimonial'],
    mutationFn: async (testimonialData) => {
      const payload = await createTestimonialPayload(
        testimonialData,
        testimonialData.id,
      );
      const response = await axiosInstance.post(
        '/testimonial/update',
        payload,
        {
          headers: { 'Content-Type': 'application/json' },
        },
      );
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to update testimonial',
        true,
      );
    },
  });
};

export const useDeleteTestimonial = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteTestimonial'],
    mutationFn: async (testimonialId) => {
      const response = await axiosInstance.delete('/testimonial/delete', {
        data: { id: testimonialId },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: ['testimonials'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to delete testimonial',
        true,
      );
    },
  });
};
