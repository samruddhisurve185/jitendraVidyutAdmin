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

const QUERY_KEY = 'industries';
const UPLOAD_FOLDER = 'master/industries';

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

export const useGetIndustries = ({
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

   const { data } = await axiosInstance.get(`/industry?${params.toString()}`);
   return data;
  },
  placeholderData: keepPreviousData,
  retry: 1,
  refetchOnWindowFocus: true,
  refetchOnReconnect: true,
 });

export const useGetIndustryOptions = () =>
 useQuery({
  queryKey: [QUERY_KEY, 'options'],
  queryFn: async () => {
   const { data } = await axiosInstance.get('/industry/get');
   return data?.data || [];
  },
  staleTime: 60 * 1000,
 });

export const useCreateIndustry = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationKey: ['createIndustry'],
  mutationFn: async (values) => {
   const imageKey = await uploadFile(values.image, UPLOAD_FOLDER);
   const { data } = await axiosInstance.post('/industry/add', {
    name: values.name,
    sequence: Number(values.sequence),
    status: values.status === 'active',
    imageKey,
    imageAlt: createImageAlt(values.imageAlt, values.name),
   });
   return data;
  },
  onSuccess: () => {
   showSuccess('Added Successfully!');
   queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
  },
  onError: (error) => showError(error, 'Failed to add industry'),
 });
};

export const useUpdateIndustry = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationKey: ['updateIndustry'],
  mutationFn: async (values) => {
   const imageKey = await uploadFile(values.image, UPLOAD_FOLDER);
   const { data } = await axiosInstance.post('/industry/update', {
    id: values.id,
    name: values.name,
    sequence: Number(values.sequence),
    status: values.status === 'active',
    imageKey,
    imageAlt: createImageAlt(values.imageAlt, values.name),
    removeImage: values.removeImage === true || values.removeImage === 'true',
   });
   return data;
  },
  onSuccess: () => {
   showSuccess('Updated Successfully!');
   queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
  },
  onError: (error) => showError(error, 'Failed to update industry'),
 });
};

export const useDeleteIndustry = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationKey: ['deleteIndustry'],
  mutationFn: async (id) => {
   const { data } = await axiosInstance.delete('/industry/delete', {
    data: { id },
   });
   return data;
  },
  onSuccess: () => {
   showSuccess('Deleted Successfully!');
   queryClient.invalidateQueries({ queryKey: [QUERY_KEY] });
  },
  onError: (error) => showError(error, 'Failed to delete industry'),
 });
};