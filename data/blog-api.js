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

export const BLOGS_KEY = 'blogs';
export const BLOG_CATEGORY_OPTIONS_KEY = 'blog-category-options';
export const AUTHOR_OPTIONS_KEY = 'author-options';
export const BLOG_SERVICE_OPTIONS_KEY = 'blog-service-options';
export const BLOG_CASE_STUDY_OPTIONS_KEY = 'blog-case-study-options';
const UPLOAD_FOLDER = 'master/blogs';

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

const buildBlogPayload = async (values) => {
  const title = typeof values.title === 'string' ? values.title.trim() : '';
  const coverImageKey = await uploadIfFile(values.coverImage);

  const blogMedia = (
    await Promise.all(
      (values.blogMedia || [])
        .filter((row) => !row?.removed)
        .map(async (row, idx) => {
          const fileKey = await uploadIfFile(row?.file);
          const filePath = fileKey ? '' : row?.filePath || '';
          if (!fileKey && !filePath) return null;
          return {
            ...(row?._id || row?.id ? { _id: row._id || row.id } : {}),
            mediaType: row?.mediaType || 'image',
            fileKey: fileKey || undefined,
            filePath,
            imageAlt: createImageAlt(row?.imageAlt, title),
            sequence: Number(row?.sequence) || idx + 1,
          };
        }),
    )
  ).filter(Boolean);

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
    ...(values.slug !== undefined && values.slug.trim()
      ? { slug: values.slug.trim() }
      : {}),
    subtitle: values.subtitle?.trim() || '',
    blogCategory: values.blogCategory || '',
    author: values.author || null,
    authorType: values.authorType || '',
    services: Array.isArray(values.services) ? values.services : [],
    caseStudies: Array.isArray(values.caseStudies) ? values.caseStudies : [],
    coverImageKey: coverImageKey || undefined,
    coverImageAlt: createImageAlt(values.coverImageAlt, title),
    removeCoverImage: Boolean(values.removeCoverImage),
    description1: values.description1?.trim() || '',
    description2: values.description2?.trim() || '',
    contentLanguage: values.contentLanguage || 'english',
    keyTakeaways: values.keyTakeaways?.trim() || '',
    keywords: values.keywords?.trim() || '',
    publishDate: values.publishDate || null,
    updateSlug: values.updateSlug === true,
    status: values.status !== false,
    blogMedia,
    faqs,
  };
};

export const useGetBlogCategoryOptions = () =>
  useQuery({
    queryKey: [BLOG_CATEGORY_OPTIONS_KEY],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/blog-category/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetAuthorOptions = () =>
  useQuery({
    queryKey: [AUTHOR_OPTIONS_KEY],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/author/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetBlogServiceOptions = () =>
  useQuery({
    queryKey: [BLOG_SERVICE_OPTIONS_KEY],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/service/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetBlogCaseStudyOptions = () =>
  useQuery({
    queryKey: [BLOG_CASE_STUDY_OPTIONS_KEY],
    queryFn: async () => {
      const { data } = await axiosInstance.get('/case-study/get');
      return Array.isArray(data?.data) ? data.data : [];
    },
    staleTime: 0,
    refetchOnMount: 'always',
    refetchOnWindowFocus: true,
  });

export const useGetBlogs = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  statusFilters = [],
  contentLanguage = '',
  startDate = '',
  endDate = '',
} = {}) =>
  useQuery({
    queryKey: [
      BLOGS_KEY,
      page,
      limit,
      searchQuery,
      statusFilters,
      contentLanguage,
      startDate,
      endDate,
    ],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (searchQuery) params.set('search', searchQuery);
      statusFilters.forEach((s) => params.append('status', s));
      if (contentLanguage) params.set('contentLanguage', contentLanguage);
      if (startDate) params.set('startDate', startDate);
      if (endDate) params.set('endDate', endDate);
      const { data } = await axiosInstance.get(`/blog?${params}`);
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
  });

export const useGetBlogById = (id) =>
  useQuery({
    queryKey: [BLOGS_KEY, id],
    queryFn: async () => {
      const { data } = await axiosInstance.get(`/blog/${id}`);
      return data?.data || null;
    },
    enabled: Boolean(id),
    retry: 1,
  });

export const fetchBlogForUpdate = async (id) => {
  const { data } = await axiosInstance.get(`/blog/${id}`);
  return data;
};

export const useCreateBlog = (options = {}) => {
  const { silent = false } = options;
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['createBlog'],
    mutationFn: async (values) => {
      const payload = await buildBlogPayload(values);
      const { data } = await axiosInstance.post('/blog/add', payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [BLOGS_KEY] });
      if (!silent) showSuccess('Added Successfully!');
    },
    onError: (error) => showError(error, 'Failed to add blog.'),
  });
};

export const useUpdateBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['updateBlog'],
    mutationFn: async ({ id, values }) => {
      const payload = await buildBlogPayload(values);
      const { data } = await axiosInstance.post('/blog/update', {
        id,
        ...payload,
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BLOGS_KEY] });
      showSuccess('Updated Successfully!');
    },
    onError: (error) => showError(error, 'Failed to update blog.'),
  });
};

export const useDeleteBlog = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationKey: ['deleteBlog'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/blog/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [BLOGS_KEY] });
      showSuccess('Deleted Successfully!');
    },
    onError: (error) => showError(error, 'Failed to delete blog.'),
  });
};
