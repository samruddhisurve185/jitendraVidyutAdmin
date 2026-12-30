// import axios from 'axios';
// import { axiosInstance } from '@/lib/utils';

// const getAssetBaseUrl = () => {
//   const baseUrl =
//     process.env.NEXT_PUBLIC_ASSET_BASE_URL ||
//     process.env.NEXT_PUBLIC_API_URL ||
//     'http://localhost:8000';

//   return baseUrl.replace(/\/admin\/?$/, '').replace(/\/+$/, '');
// };

// export const resolveFileUrl = (value) => {
//   if (typeof value !== 'string' || !value.trim()) return '';

//   const fileUrl = value.trim();
//   if (/^(?:https?:)?\/\//i.test(fileUrl) || /^(?:data|blob):/i.test(fileUrl)) {
//     return fileUrl;
//   }

//   return `${getAssetBaseUrl()}/${fileUrl.replace(/^\/+/, '')}`;
// };

// export const uploadFile = async (file, folder) => {
//   if (!file) return '';

//   const { data: target } = await axiosInstance.post('/get-presigned-url', {
//     fileName: file.name,
//     fileType: file.type,
//     folder,
//   });

//   if (target?.mode === 'asset') {
//     const formData = new FormData();
//     formData.append('file', file);
//     formData.append('folder', folder);
//     const apiBaseUrl = axiosInstance.defaults.baseURL || '';
//     const uploadEndpoint = /\/admin\/?$/.test(apiBaseUrl)
//       ? '/upload-asset'
//       : '/admin/upload-asset';

//     const { data } = await axiosInstance.post(uploadEndpoint, formData, {
//       headers: { 'Content-Type': 'multipart/form-data' },
//     });

//     if (!data?.key) {
//       throw new Error('Asset upload did not return a file key');
//     }

//     return data.key;
//   }

//   if (target?.mode && target.mode !== 's3') {
//     throw new Error(`Unsupported file storage mode: ${target.mode}`);
//   }

//   if (!target?.presignedUrl || !target?.key) {
//     throw new Error('Unable to prepare file upload');
//   }

//   await axios.put(target.presignedUrl, file, {
//     headers: { 'Content-Type': file.type },
//   });

//   return target.key;
// };


// lib/upload.js
// Single upload helper for EVERY module. The backend decides S3 vs asset
// (STORAGE_TYPE in backend .env) - the frontend never needs to know.
import axios from 'axios';
import { axiosInstance } from '@/lib/utils';

const getApiOrigin = () =>
  (process.env.NEXT_PUBLIC_API_URL || 'http://localhost:9000/admin').replace(/\/admin\/?$/, '');

// Uploads a File and returns its `key` (send this to the API as imageKey)
export const uploadFile = async (file, folder) => {
  if (!file) return '';

  const { data } = await axiosInstance.post('/get-presigned-url', {
    fileName: file.name,
    fileType: file.type,
    folder,
  });

  // STORAGE_TYPE=asset -> POST the file to our own backend (multer).
  // Backend gives the exact endpoint in data.uploadUrl, e.g.
  // "/admin/upload-asset?key=officeuser/123-a.png"
  if (data.mode === 'asset') {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axiosInstance.post(
      `${getApiOrigin()}${data.uploadUrl}`, // absolute URL, so "/admin" is not doubled
      formData,
      { headers: { 'Content-Type': 'multipart/form-data' } },
    );
    return res.data.key;
  }

  // STORAGE_TYPE=s3 -> PUT straight to S3
  if (!data.presignedUrl || !data.key) {
    throw new Error('Unable to prepare file upload');
  }
  await axios.put(data.presignedUrl, file, {
    headers: { 'Content-Type': file.type },
  });
  return data.key;
};

// Turns whatever the API returned into a displayable URL.
// Full URL (s3 or asset)  -> unchanged
// Legacy "/Uploads/x.jpg" -> prefixed with the API origin
export const resolveFileUrl = (value) => {
  if (!value) return null;
  if (/^https?:\/\//i.test(value)) return value;
  const origin = getApiOrigin();
  return `${origin}${value.startsWith('/') ? '' : '/'}${value}`;
};
