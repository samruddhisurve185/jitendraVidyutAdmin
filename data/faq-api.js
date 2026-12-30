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

/**
 * Hook to fetch FAQs with pagination and search
 * Handles Active/Inactive status filters (converts to true/false for API)
 */
export const useGetFaqServiceOptions = () =>
  useQuery({
    queryKey: ['faq-service-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetFaqBlogOptions = () =>
  useQuery({
    queryKey: ['faq-blog-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/blog/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetFaqCaseStudyOptions = () =>
  useQuery({
    queryKey: ['faq-casestudy-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/case-study/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetFaqs = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
}) => {
  return useQuery({
    queryKey: ['faqs', page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      if (statusFilters.length > 0) {
        statusFilters.forEach((status) => {
          const apiStatus = status === 'active' ? 'true' : 'false';
          params.append('status', apiStatus);
        });
      }

      const response = await axiosInstance.get(`/faq?${params.toString()}`);
      return response.data;
    },
    staleTime: Number.POSITIVE_INFINITY,
    gcTime: 1000 * 60 * 60,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
    retry: 1,
  });
};

export const useCreateFaq = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createFaq'],
    mutationFn: async (faqData) => {
      const apiData = {
        question: faqData.question,
        answer: faqData.answer,
        sequence: parseInt(faqData.sequence),
        type: faqData.type,
        fieldId: faqData.fieldId ?? null,
        status: faqData.status === 'active',
      };

      const response = await axiosInstance.post('/faq/add', apiData);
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
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'An unknown error occurred.';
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

export const useUpdateFaq = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateFaq'],
    mutationFn: async (faqData) => {
      const apiData = {
        id: faqData.id,
        question: faqData.question,
        answer: faqData.answer,
        sequence: parseInt(faqData.sequence),
        type: faqData.type,
        fieldId: faqData.fieldId ?? null,
        status: faqData.status === 'active',
      };

      const response = await axiosInstance.post('/faq/update', apiData);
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
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'An unknown error occurred.';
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

/**
 * Hook to delete a FAQ
 */
export const useDeleteFaq = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteFaq'],
    mutationFn: async (faqId) => {
      const response = await axiosInstance.delete('/faq/delete', {
        data: { id: faqId },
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
      queryClient.invalidateQueries({ queryKey: ['faqs'] });
    },
    onError: (error) => {
      const errorMessage =
        error.response?.data?.message ||
        error.message ||
        'An unknown error occurred.';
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
