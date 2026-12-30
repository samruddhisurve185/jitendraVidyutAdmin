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

export const BRANDING_LIST_KEY = 'branding-admin';
export const BRANDING_ACTIVE_KEY = 'branding-active';
// backend only accepts keys inside this folder for this module
const UPLOAD_FOLDER = 'master/branding';

// form field -> request body names
const IMAGE_FIELDS = [
  ['loginLogo', 'loginLogoKey', 'removeLoginLogo'],
  ['loginBgImage', 'loginBgImageKey', 'removeLoginBgImage'],
  ['sidebarLogo', 'sidebarLogoKey', 'removeSidebarLogo'],
  ['smallSidebarLogo', 'smallSidebarLogoKey', 'removeSmallSidebarLogo'],
  ['favicon', 'faviconKey', 'removeFavicon'],
];

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message ||
  error?.response?.data?.error ||
  error?.message ||
  fallback;

const showSuccess = (message) =>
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

const showError = (error, fallback) =>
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

// Public endpoint - works on the login page too (no auth needed)
export const fetchActiveBranding = async () => {
  const { data } = await axiosInstance.get('/auth/branding');
  return data?.data || null;
};

// Uploads every newly picked file in parallel, returns the body fragment
const buildImagePayload = async (values) => {
  const entries = await Promise.all(
    IMAGE_FIELDS.map(async ([field, keyName, removeName]) => {
      const key = await uploadFile(values[field], UPLOAD_FOLDER);
      return {
        [keyName]: key,
        [removeName]:
          values[removeName] === true || values[removeName] === 'true',
      };
    }),
  );
  return Object.assign({}, ...entries);
};

export const useGetBrandings = ({
  page = 1,
  limit = 10,
  searchQuery = '',
} = {}) =>
  useQuery({
    queryKey: [BRANDING_LIST_KEY, page, limit, searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
      });
      if (searchQuery) params.set('search', searchQuery);
      const { data } = await axiosInstance.get(`/branding?${params}`);
      return data;
    },
    placeholderData: keepPreviousData,
    retry: 1,
  });

const useRefreshBranding = () => {
  const queryClient = useQueryClient();
  return () => {
    queryClient.invalidateQueries({ queryKey: [BRANDING_LIST_KEY] });
    queryClient.invalidateQueries({ queryKey: [BRANDING_ACTIVE_KEY] });
  };
};

export const useCreateBranding = () => {
  const refresh = useRefreshBranding();
  return useMutation({
    mutationKey: ['createBranding'],
    mutationFn: async (values) => {
      const images = await buildImagePayload(values);
      const { data } = await axiosInstance.post('/branding/add', {
        name: values.name,
        sidebarBgColor: values.sidebarBgColor,
        sidebarTextColor: values.sidebarTextColor,
        isActive: values.status === 'active',
        ...images,
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      refresh();
    },
    onError: (error) => showError(error, 'Failed to add branding'),
  });
};

export const useUpdateBranding = () => {
  const refresh = useRefreshBranding();
  return useMutation({
    mutationKey: ['updateBranding'],
    mutationFn: async (values) => {
      const images = await buildImagePayload(values);
      const { data } = await axiosInstance.post('/branding/update', {
        id: values.id,
        name: values.name,
        sidebarBgColor: values.sidebarBgColor,
        sidebarTextColor: values.sidebarTextColor,
        isActive: values.status === 'active',
        googleAnalytics4: values.googleAnalytics4?.trim() || '',
        metaPixel: values.metaPixel?.trim() || '',
        googleTagManager: values.googleTagManager?.trim() || '',
        ...images,
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      refresh();
    },
    onError: (error) => showError(error, 'Failed to update branding'),
  });
};

// "Set active" button in the list - no images involved
export const useActivateBranding = () => {
  const refresh = useRefreshBranding();
  return useMutation({
    mutationKey: ['activateBranding'],
    mutationFn: async (item) => {
      const { data } = await axiosInstance.post('/branding/update', {
        id: item._id,
        name: item.name,
        sidebarBgColor: item.sidebarBgColor,
        sidebarTextColor: item.sidebarTextColor,
        isActive: true,
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Branding activated!');
      refresh();
    },
    onError: (error) => showError(error, 'Failed to activate branding'),
  });
};

export const useDeleteBranding = () => {
  const refresh = useRefreshBranding();
  return useMutation({
    mutationKey: ['deleteBranding'],
    mutationFn: async (id) => {
      const { data } = await axiosInstance.delete('/branding/delete', {
        data: { id },
      });
      return data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      refresh();
    },
    onError: (error) => showError(error, 'Failed to delete branding'),
  });
};
