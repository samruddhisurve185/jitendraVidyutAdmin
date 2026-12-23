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

export const SERVICES_KEY = 'services';
export const SERVICE_CATEGORY_OPTIONS_KEY = 'service-category-options';
export const SERVICE_SUBCATEGORY_OPTIONS_KEY = 'service-subcategory-options';
const UPLOAD_FOLDER = 'master/services';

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

const uploadIfFile = async (file) =>
  typeof File !== 'undefined' && file instanceof File
    ? await uploadFile(file, UPLOAD_FOLDER)
    : '';

const buildServicePayload = async (values) => {
  const title = typeof values.title === 'string' ? values.title.trim() : '';
  const coverImageKey = await uploadIfFile(values.coverImage);

  const sections = await Promise.all(
    (values.sections || []).map(async (sec, sIdx) => {
      const secTitle = typeof sec?.title === 'string' ? sec.title.trim() : '';
      const secImageKey = await uploadIfFile(sec?.imageFile);
      const contents = await Promise.all(
        (sec?.contents || []).map(async (item, cIdx) => {
          const itemTitle =
            typeof item?.title === 'string' ? item.title.trim() : '';
          const itemImageKey = await uploadIfFile(item?.imageFile);
          return {
            ...(item?._id ? { _id: item._id } : {}),
            title: itemTitle,
            subtitle: item?.subtitle?.trim() || '',
            description: item?.description?.trim() || '',
            imageKey: itemImageKey || undefined,
            existingImage: itemImageKey ? '' : item?.image || '',
            removeImage: Boolean(item?.removeImage),
            imageAlt: createImageAlt(item?.imageAlt, itemTitle || title),
            sequence:
              item?.sequence !== '' && item?.sequence !== undefined
                ? Number(item.sequence)
                : cIdx + 1,
            status: item?.status !== false,
          };
        }),
      );

      return {
        ...(sec?._id ? { _id: sec._id } : {}),
        title: secTitle,
        subtitle: sec?.subtitle?.trim() || '',
        description: sec?.description?.trim() || '',
        imageKey: secImageKey || undefined,
        existingImage: secImageKey ? '' : sec?.image || '',
        removeImage: Boolean(sec?.removeImage),
        imageAlt: createImageAlt(sec?.imageAlt, secTitle || title),
        sequence:
          sec?.sequence !== '' && sec?.sequence !== undefined
            ? Number(sec.sequence)
            : sIdx + 1,
        status: sec?.status !== false,
        contents: contents.filter((c) => c.title),
      };
    }),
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

  return {
    title,
    subtitle: values.subtitle?.trim() || '',
    serviceCategoryId: values.serviceCategoryId || '',
    serviceSubcategoryId: values.serviceSubcategoryId || null,
    coverImageKey: coverImageKey || undefined,
    coverImageAlt: createImageAlt(values.coverImageAlt, title),
    removeCoverImage: Boolean(values.removeCoverImage),
    description1: values.description1?.trim() || '',
    description2: values.description2?.trim() || '',
    serviceSectionCount:
      values.serviceSectionCount !== '' &&
        values.serviceSectionCount !== undefined &&
        values.serviceSectionCount !== null
        ? Number(values.serviceSectionCount)
        : sections.filter((s) => s.title).length,
    status: values.status !== false,
    sections: sections.filter((s) => s.title),
    faqs,
  };
};

export const useGetServiceCategoryOptions = () =>
  useQuery({
    queryKey: [SERVICE_CATEGORY_OPTIONS_KEY],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service-category/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetServiceSubcategoryOptions = (serviceCategoryId) =>
  useQuery({
    queryKey: [SERVICE_SUBCATEGORY_OPTIONS_KEY, serviceCategoryId || 'all'],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (serviceCategoryId) params.set('serviceCategoryId', serviceCategoryId);
      const { data } = await axiosInstance.get(
        `/service-subcategory/get${params.toString() ? `?${params}` : ''}`,
      );
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: Boolean(serviceCategoryId),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetServices = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
} = {}) =>
  useQuery({
    queryKey: [SERVICES_KEY, page, limit, searchQuery, statusFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (searchQuery) params.set('search', searchQuery);
      statusFilters.forEach((s) => params.append('status', s));
      const { data } = await axiosInstance.get(`/service?${params}`);
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
  });

export const useGetServiceById = (id) =>
  useQuery({
    queryKey: [SERVICES_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/service/${id}`);
      return data?.data || null;
    },
    enabled: Boolean(id),
    retry: 1,
  });

export const useCreateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['createService'],
    mutationFn: async (values) => {
      const payload = await buildServicePayload(values);
      const { data } = await axiosInstance.post('/service/add', payload);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [SERVICES_KEY] });
      showSuccess('Added Successfully!');
    },
    onError: (error) => showError(error, 'Failed to add service.'),
  });
};

export const useUpdateService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['updateService'],
    mutationFn: async ({ id, values }) => {
      const payload = await buildServicePayload(values);
      const { data } = await axiosInstance.post('/service/update', {
        id,
        ...payload,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [SERVICES_KEY] });
      showSuccess('Updated Successfully!');
    },
    onError: (error) => showError(error, 'Failed to update service.'),
  });
};

export const useDeleteService = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['deleteService'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/service/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [SERVICES_KEY] });
      showSuccess('Deleted successfully!');
    },
    onError: (error) => showError(error, 'Failed to delete service.'),
  });
};
