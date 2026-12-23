import { RiCheckboxCircleFill, RiErrorWarningFill } from '@remixicon/react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { uploadFile } from '@/lib/upload';
import { axiosInstance } from '@/lib/utils';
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


const inferDocumentMimeType = (file) => {
  if (!file) return '';
  if (file.type) return file.type;
  const lowerName = (file.name || '').toLowerCase();
  if (lowerName.endsWith('.pdf')) return 'application/pdf';
  if (lowerName.endsWith('.doc')) return 'application/msword';
  if (lowerName.endsWith('.docx')) {
    return 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
  }
  return '';
};

const ensureTypedFile = (file) => {
  if (typeof File === 'undefined' || !(file instanceof File)) return file;
  if (file.type) return file;
  const inferred = inferDocumentMimeType(file);
  if (!inferred) return file;
  return new File([file], file.name, {
    type: inferred,
    lastModified: file.lastModified,
  });
};

const uploadDocumentRows = async (documentFiles = [], documentName = '') => {
  const preparedRows = [];

  for (const row of documentFiles) {
    if (row?.removed) continue;

    const fileKey =
      typeof File !== 'undefined' && row.file instanceof File
        ? await uploadFile(
          ensureTypedFile(row.file),
          'master/company-documents/files',
        )
        : '';

    const imageKey =
      typeof File !== 'undefined' && row.imageFile instanceof File
        ? await uploadFile(row.imageFile, 'master/company-documents/covers')
        : '';

    preparedRows.push({
      ...(row.isExisting && row.id ? { id: row.id } : {}),
      fileKey,
      removeFile: Boolean(row.isExisting && row.removeFile),
      imageKey,
      removeImage: Boolean(row.isExisting && row.removeImage),
      imageAlt: createImageAlt(row.imageAlt, documentName),
    });
  }

  return preparedRows;
};

const createCompanyDocumentPayload = async (documentData, id) => {
  const documentFiles = await uploadDocumentRows(
    documentData.documentFiles,
    documentData.name,
  );

  return {
    ...(id && { id }),
    name: documentData.name,
    type: documentData.type,
    sequence: documentData.sequence,
    description: documentData.description || '',
    date: documentData.date || null,
    documentFiles,
  };
};

export const useGetDocuments = ({
  page = 1,
  limit = 10,
  searchQuery = '',
  typeFilters = [],
}) => {
  return useQuery({
    queryKey: ['company-documents', page, limit, searchQuery, typeFilters],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: String(page),
        limit: String(limit),
        ...(searchQuery ? { search: searchQuery } : {}),
      });

      typeFilters.forEach((type) => {
        params.append('type', type);
      });

      const response = await axiosInstance.get(
        `/company-document?${params.toString()}`,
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

export const useCreateDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['createCompanyDocument'],
    mutationFn: async (documentData) => {
      const payload = await createCompanyDocumentPayload(documentData);
      const response = await axiosInstance.post('/company-document/add', payload);
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Added Successfully!');
      queryClient.invalidateQueries({ queryKey: ['company-documents'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to add company document',
        true,
      );
    },
  });
};

export const useUpdateDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['updateCompanyDocument'],
    mutationFn: async (documentData) => {
      const payload = await createCompanyDocumentPayload(
        documentData,
        documentData.id,
      );
      const response = await axiosInstance.post(
        '/company-document/update',
        payload,
      );
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Updated Successfully!');
      queryClient.invalidateQueries({ queryKey: ['company-documents'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to update company document',
        true,
      );
    },
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ['deleteCompanyDocument'],
    mutationFn: async (documentId) => {
      const response = await axiosInstance.delete('/company-document/delete', {
        data: { id: documentId },
      });
      return response.data;
    },
    onSuccess: () => {
      showSuccess('Deleted Successfully!');
      queryClient.invalidateQueries({ queryKey: ['company-documents'] });
    },
    onError: (error) => {
      showMutationToast(
        error.response?.data?.message ||
        error.message ||
        'Failed to delete company document',
        true,
      );
    },
  });
};
