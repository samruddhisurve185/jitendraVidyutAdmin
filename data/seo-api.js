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
import { uploadFile } from '@/lib/upload';
import { axiosInstance } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';

export const SEOS_KEY = 'seos';
export const SEO_TARGETS_KEY = 'seo-targets';
const UPLOAD_FOLDER = 'master/seo';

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

const buildSeoPayload = async (values) => {
  const ogImageKey = await uploadIfFile(values.ogImageFile);
  const ogImageValue = ogImageKey ? '' : values.ogImage || '';

  return {
    title: values.title?.trim() || '',
    type: values.type || 'static',
    fieldId: values.fieldId || '',
    slug: values.slug?.trim() || '',
    metaTitle: values.metaTitle?.trim() || '',
    metaDescription: values.metaDescription?.trim() || '',
    metaKeyword: values.metaKeyword?.trim() || '',
    primaryKeyword: values.primaryKeyword?.trim() || '',
    secondaryKeywords: Array.isArray(values.secondaryKeywords)
      ? values.secondaryKeywords.map((k) => String(k).trim()).filter(Boolean)
      : typeof values.secondaryKeywords === 'string'
        ? values.secondaryKeywords
            .split(',')
            .map((k) => k.trim())
            .filter(Boolean)
        : [],
    canonicalUrl: values.canonicalUrl?.trim() || '',
    sitemapInclusion: values.sitemapInclusion !== false,
    pageLanguage: values.pageLanguage || 'en',
    ogTitle: values.ogTitle?.trim() || '',
    ogDescription: values.ogDescription?.trim() || '',
    ogImageKey: ogImageKey || undefined,
    ogImage: ogImageValue,
    ogImageAlt: values.ogImageAlt?.trim() || '',
    ogImageWidth: String(values.ogImageWidth ?? '').trim(),
    ogImageHeight: String(values.ogImageHeight ?? '').trim(),
    ogImageType: values.ogImageType?.trim() || '',
    ogType: values.ogType?.trim() || '',
    ogUrl: values.ogUrl?.trim() || '',
    ogSiteName: values.ogSiteName?.trim() || '',
    twitterTitle: values.twitterTitle?.trim() || '',
    twitterDescription: values.twitterDescription?.trim() || '',
    twitterImageKey: ogImageKey || undefined,
    twitterImage: ogImageValue,
    twitterImageAlt: values.twitterImageAlt?.trim() || '',
    twitterSiteHandle: values.twitterSiteHandle?.trim() || '',
    twitterType: values.twitterType?.trim() || '',
    robot: values.robot?.trim() || '',
    selectedSchemas: Array.isArray(values.selectedSchemas)
      ? values.selectedSchemas
      : [],
    organizationSchema: values.organizationSchema?.trim() || '',
    websiteSchema: values.websiteSchema?.trim() || '',
    articleSchema: values.articleSchema?.trim() || '',
    authorSchema: values.authorSchema?.trim() || '',
    serviceSchema: values.serviceSchema?.trim() || '',
    productSchema: values.productSchema?.trim() || '',
    localBusinessSchema: values.localBusinessSchema?.trim() || '',
    breadcrumbListSchema: values.breadcrumbListSchema?.trim() || '',
    faqPageSchema: values.faqPageSchema?.trim() || '',
    eventSchema: values.eventSchema?.trim() || '',
    jobPostingSchema: values.jobPostingSchema?.trim() || '',
    reviewSchema: values.reviewSchema?.trim() || '',
    status: values.status !== false,
  };
};

export const useGetSeoTargets = (type) =>
  useQuery({
    queryKey: [SEO_TARGETS_KEY, type],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/seo/targets?type=${type}`);
      return Array.isArray(data?.data) ? data.data : [];
    },
    enabled: Boolean(type),
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetSeos = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  typeFilter = '',
} = {}) =>
  useQuery({
    queryKey: [SEOS_KEY, page, limit, searchQuery, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (searchQuery) params.set('search', searchQuery);
      if (typeFilter) params.set('type', typeFilter);
      const { data } = await axiosInstance.get(`/seo?${params}`);
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
  });

export const useCreateSeo = (options = {}) => {
  const { silent = false } = options;
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['createSeo'],
    mutationFn: async (values) => {
      const payload = await buildSeoPayload(values);
      const { data } = await axiosInstance.post('/seo/add', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [SEOS_KEY] });
      if (!silent) showSuccess('Added Successfully!');
    },
    onError: (error) => showError(error, 'Failed to add SEO.'),
  });
};

export const useUpdateSeo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['updateSeo'],
    mutationFn: async ({ id, values }) => {
      const payload = await buildSeoPayload(values);
      const { data } = await axiosInstance.post('/seo/update', {
        id,
        ...payload,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [SEOS_KEY] });
      showSuccess('Updated Successfully!');
    },
    onError: (error) => showError(error, 'Failed to update SEO.'),
  });
};

export const useDeleteSeo = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['deleteSeo'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/seo/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [SEOS_KEY] });
      showSuccess('Deleted Successfully!');
    },
    onError: (error) => showError(error, 'Failed to delete SEO.'),
  });
};
