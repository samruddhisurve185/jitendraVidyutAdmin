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

const QUERY_KEY = 'casestudies';
const UPLOAD_FOLDER = 'master/casestudies';
const MEDIA_UPLOAD_FOLDER = 'master/casestudies/media';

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

const prepareMediaPayload = async (mediaRows = [], caseStudyName = '') => {
  const prepared = [];

  for (const row of mediaRows) {
    if (row?.removed) continue;

    const fileKey =
      typeof File !== 'undefined' && row.file instanceof File
        ? await uploadFile(row.file, MEDIA_UPLOAD_FOLDER)
        : '';

    prepared.push({
      ...(row.isExisting && row.id ? { id: row.id } : {}),
      mediaType: row.mediaType || 'image',
      fileKey,
      imageAlt: createImageAlt(row.imageAlt, caseStudyName),
      sequence: Number(row.sequence),
    });
  }

  return prepared;
};

export const useGetCaseStudyCategoryOptions = () =>
  useQuery({
    queryKey: ['casestudy-category-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/case-study-category/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetCaseStudyServiceOptions = () =>
  useQuery({
    queryKey: ['casestudy-service-options'],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetCaseStudies = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
} = {}) =>
  useQuery({
    queryKey: [QUERY_KEY, page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (searchQuery) params.set('search', searchQuery);
      statusFilters.forEach((status) => {
        params.append('status', String(status === 'active'));
      });

      const { data } = await axiosInstance.get(`/case-study?${params.toString()}`);
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
    refetchOnWindowFocus: true,
    refetchOnReconnect: true,
  });

export const useGetCaseStudy = (id) =>
  useQuery({
    queryKey: [QUERY_KEY, 'detail', id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/case-study/${id}`);
      return data?.data || null;
    },
    enabled: Boolean(id && /^[0-9a-fA-F]{24}$/.test(id)),
    retry: 1,
    refetchOnWindowFocus: false,
  });

export const useCreateCaseStudy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createCaseStudy'],
    mutationFn: async (values) => {
      const imageKey =
        typeof File !== 'undefined' && values.image instanceof File
          ? await uploadFile(values.image, UPLOAD_FOLDER)
          : '';
      const caseStudyMedia = await prepareMediaPayload(
        values.caseStudyMedia,
        values.name,
      );

      const faqs = (values.faqs || [])
        .map((faq, idx) => ({
          ...(faq?._id ? { _id: faq._id } : {}),
          question: faq?.question?.trim() || '',
          answer: faq?.answer?.trim() || '',
          sequence:
            faq?.sequence !== '' && faq?.sequence !== undefined
              ? Number(faq.sequence)
              : idx + 1,
          status: faq?.status !== false,
        }))
        .filter((f) => f.question && f.answer);

      const { data } = await axiosInstance.post('/case-study/add', {
        caseStudyCategory: values.caseStudyCategory || null,
        services: Array.isArray(values.services) ? values.services : [],
        name: values.name,
        subtitle: values.subtitle || '',
        imageKey,
        imageAlt: createImageAlt(values.imageAlt, values.name),
        tags: values.tags || '',
        description1: values.description1,
        description2: values.description2 || '',
        date: values.date || null,
        status: values.status === 'active',
        caseStudyMedia,
        faqs,
      });

      return data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
    onError: (error) => showError(error, 'Failed to add case study'),
  });
};

export const useUpdateCaseStudy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateCaseStudy'],
    mutationFn: async (values) => {
      const imageKey =
        typeof File !== 'undefined' && values.image instanceof File
          ? await uploadFile(values.image, UPLOAD_FOLDER)
          : '';
      const caseStudyMedia = await prepareMediaPayload(
        values.caseStudyMedia,
        values.name,
      );

      const faqs = (values.faqs || [])
        .map((faq, idx) => ({
          ...(faq?._id ? { _id: faq._id } : {}),
          question: faq?.question?.trim() || '',
          answer: faq?.answer?.trim() || '',
          sequence:
            faq?.sequence !== '' && faq?.sequence !== undefined
              ? Number(faq.sequence)
              : idx + 1,
          status: faq?.status !== false,
        }))
        .filter((f) => f.question && f.answer);

      const { data } = await axiosInstance.post('/case-study/update', {
        id: values.id,
        caseStudyCategory: values.caseStudyCategory || null,
        services: Array.isArray(values.services) ? values.services : [],
        name: values.name,
        subtitle: values.subtitle || '',
        imageKey,
        imageAlt: createImageAlt(values.imageAlt, values.name),
        removeImage:
          values.removeImage === true || values.removeImage === 'true',
        tags: values.tags || '',
        description1: values.description1,
        description2: values.description2 || '',
        date: values.date || null,
        status: values.status === 'active',
        caseStudyMedia,
        faqs,
      });

      return data;
    },
    onSuccess: (_, variables) => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
      if (variables?.id) {
        queryClient.invalidateQueries({
          queryKey: [QUERY_KEY, 'detail', variables.id],
        });
      }
    },
    onError: (error) => showError(error, 'Failed to update case study'),
  });
};

export const useDeleteCaseStudy = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteCaseStudy'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/case-study/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
    },
    onError: (error) => showError(error, 'Failed to delete case study'),
  });
};
