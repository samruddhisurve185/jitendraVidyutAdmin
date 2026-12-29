'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { useCreateDocument, useUpdateDocument } from '@/data/documents-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { FileText, Image, Pencil, PlusCircle, Trash, X } from 'lucide-react';
import { useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { createImageAlt } from '@/lib/helpers';
import { resolveFileUrl } from '@/lib/upload';
import { usePermission } from '@/hooks/use-permission';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinners';
import { Textarea } from '@/components/ui/textarea';
import {
  COMPANY_DOCUMENT_TYPES,
  DocumentSchema,
} from '../schemas/documentsSchema';

const ACCEPTED_FILE_EXTENSIONS = '.pdf';
const ACCEPTED_MIME_TYPES = ['application/pdf'];

const ACCEPTED_IMAGE_EXTENSIONS = '.jpg,.jpeg,.png,.webp';
const ACCEPTED_IMAGE_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const isAcceptedFile = (file) => {
  if (!file) return false;
  if (ACCEPTED_MIME_TYPES.includes(file.type)) return true;
  return /\.pdf$/i.test(file.name);
};

const isAcceptedImage = (file) => {
  if (!file) return false;
  if (ACCEPTED_IMAGE_MIME_TYPES.includes(file.type)) return true;
  return /\.(jpg|jpeg|png|webp)$/i.test(file.name);
};

const extractFileName = (nameOrPath) => {
  if (!nameOrPath || typeof nameOrPath !== 'string') return null;
  return nameOrPath.split('/').pop().split('?')[0];
};

const formatDateInputValue = (value) => {
  if (!value) return '';
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) return '';
  return parsed.toISOString().slice(0, 10);
};

const emptyFileRow = (defaultAlt = '') => ({
  isExisting: false,
  id: null,
  fileName: null,
  file: null,
  removeFile: false,
  removed: false,
  image: null,
  imageAlt: defaultAlt,
  altEdited: false,
  imageFile: null,
  removeImage: false,
});

const showErrorToast = (message) => {
  toast.custom(
    () => (
      <Alert variant="mono" icon="destructive">
        <AlertIcon>
          <RiErrorWarningFill />
        </AlertIcon>
        <AlertTitle>{message}</AlertTitle>
      </Alert>
    ),
    { position: TOASTER_POSITION },
  );
};

const DocumentFormModal = ({
  open,
  onClose,
  document: companyDocument,
  mode = 'add',
  resetFilters,
}) => {
  const isEditMode = mode === 'edit';
  const [imagePreviews, setImagePreviews] = useState({});

  const createDocumentMutation = useCreateDocument();
  const updateDocumentMutation = useUpdateDocument();
  const isLoading =
    createDocumentMutation.isPending || updateDocumentMutation.isPending;

  const { permissions } = usePermission();
  const canAdd = permissions.includes('add-websitemanagement-companydocuments');
  const canUpdate = permissions.includes(
    'update-websitemanagement-companydocuments',
  );

  const form = useForm({
    resolver: zodResolver(DocumentSchema),
    defaultValues: {
      name: '',
      type: 'awards',
      sequence: '',
      date: '',
      description: '',
      documentFiles: [emptyFileRow()],
    },
    mode: 'onChange',
  });

  const { control, watch, setValue, trigger } = form;

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'documentFiles',
  });

  const documentFiles = watch('documentFiles') || [];

  const visibleFieldIndexes = fields
    .map((_, index) => index)
    .filter((index) => !documentFiles[index]?.removed);

  const canRemoveRows = visibleFieldIndexes.length > 1;

  useEffect(() => {
    if (!open) return;

    if (isEditMode && companyDocument) {
      const initialPreviews = {};
      const existingRows = Array.isArray(companyDocument.documentFiles)
        ? companyDocument.documentFiles
        : [];

      const defaultAlt = createImageAlt(companyDocument.name || '');
      const initialFiles =
        existingRows.length > 0
          ? existingRows.map((item) => {
              const rowId = item._id ? String(item._id) : null;
              if (item.image && rowId) {
                initialPreviews[rowId] = resolveFileUrl(item.image);
              }
              const rowAlt = item.imageAlt || '';
              return {
                isExisting: true,
                id: rowId,
                fileName: item.filePath || null,
                file: null,
                removeFile: false,
                removed: false,
                image: item.image || null,
                imageAlt: rowAlt || defaultAlt,
                altEdited: Boolean(rowAlt.trim() && rowAlt.trim() !== defaultAlt),
                imageFile: null,
                removeImage: false,
              };
            })
          : [emptyFileRow(defaultAlt)];

      setImagePreviews(initialPreviews);
      form.reset({
        name: companyDocument.name || '',
        type: companyDocument.type || 'awards',
        sequence: companyDocument.sequence ?? '',
        date: formatDateInputValue(companyDocument.date),
        description: companyDocument.description || '',
        documentFiles: initialFiles,
      });
    } else {
      setImagePreviews({});
      form.reset({
        name: '',
        type: 'awards',
        sequence: '',
        date: '',
        description: '',
        documentFiles: [emptyFileRow()],
      });
    }

    form.clearErrors();
  }, [open, companyDocument, isEditMode, form]);

  const handleAddRow = () => {
    append(emptyFileRow(createImageAlt(form.getValues('name'))));
    setTimeout(() => trigger('documentFiles'), 0);
  };

  const handleRemoveRow = (index) => {
    if (!canRemoveRows) return;

    const row = documentFiles[index];
    if (row?.isExisting) {
      if (row.id) {
        setImagePreviews((prev) => {
          const next = { ...prev };
          delete next[row.id];
          return next;
        });
      }
      setValue(`documentFiles.${index}.removed`, true, {
        shouldValidate: true,
      });
    } else {
      setImagePreviews((prev) => {
        const next = { ...prev };
        delete next[`new-${index}`];
        return next;
      });
      remove(index);
    }
    setTimeout(() => trigger('documentFiles'), 0);
  };

  const handleFileUpload = (index) => {
    const input = window.document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPTED_FILE_EXTENSIONS;
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!isAcceptedFile(file)) {
        showErrorToast('Only PDF files are allowed (.pdf).');
        return;
      }

      if (file.size > FILE_SIZES.DOCUMENT) {
        showErrorToast(`Document ${FILE_MESSAGES.DOCUMENT}`);
        return;
      }

      setValue(`documentFiles.${index}.file`, file, { shouldValidate: true });
      setValue(`documentFiles.${index}.fileName`, file.name, {
        shouldValidate: true,
      });
      setValue(`documentFiles.${index}.removeFile`, false, {
        shouldValidate: true,
      });
      trigger('documentFiles');
    };
    input.click();
  };

  const handleRemoveFile = (index) => {
    setValue(`documentFiles.${index}.file`, null, { shouldValidate: true });
    setValue(`documentFiles.${index}.fileName`, null, { shouldValidate: true });
    setValue(`documentFiles.${index}.removeFile`, true, {
      shouldValidate: true,
    });
    trigger('documentFiles');
  };

  const handleCoverImageUpload = (index) => {
    const input = window.document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPTED_IMAGE_EXTENSIONS;
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (!isAcceptedImage(file)) {
        showErrorToast(
          'Please select a valid image (.jpg, .jpeg, .png, .webp)',
        );
        return;
      }

      if (file.size > FILE_SIZES.IMAGE) {
        showErrorToast(`Image ${FILE_MESSAGES.IMAGE}`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const row = documentFiles[index];
        const previewKey = row?.isExisting && row?.id ? row.id : `new-${index}`;
        setImagePreviews((prev) => ({
          ...prev,
          [previewKey]: reader.result,
        }));
        setValue(`documentFiles.${index}.image`, reader.result, {
          shouldValidate: true,
        });
        setValue(`documentFiles.${index}.imageFile`, file, {
          shouldValidate: true,
        });
        setValue(`documentFiles.${index}.removeImage`, false, {
          shouldValidate: true,
        });
        if (!row?.altEdited && !row?.imageAlt) {
          setValue(
            `documentFiles.${index}.imageAlt`,
            createImageAlt(form.getValues('name')),
            { shouldValidate: true },
          );
        }
        trigger('documentFiles');
      };
      reader.readAsDataURL(file);
    };
    input.click();
  };

  const handleRemoveCoverImage = (index) => {
    const row = documentFiles[index];
    const previewKey = row?.isExisting && row?.id ? row.id : `new-${index}`;

    setImagePreviews((prev) => {
      const next = { ...prev };
      delete next[previewKey];
      return next;
    });

    setValue(`documentFiles.${index}.image`, null, { shouldValidate: true });
    setValue(`documentFiles.${index}.imageFile`, null, {
      shouldValidate: true,
    });
    setValue(`documentFiles.${index}.imageAlt`, '', { shouldValidate: true });
    setValue(`documentFiles.${index}.removeImage`, true, {
      shouldValidate: true,
    });
    trigger('documentFiles');
  };

  const getImagePreview = (index) => {
    const row = documentFiles[index];
    if (!row || row.removeImage) return null;

    const key = row.isExisting && row.id ? row.id : `new-${index}`;
    if (imagePreviews[key]) return imagePreviews[key];
    return row.image ? resolveFileUrl(row.image) : null;
  };

  const handleSubmit = async (values) => {
    try {
      const payload = {
        name: values.name,
        type: values.type,
        sequence: values.sequence,
        date: values.date || null,
        description: values.description || '',
        documentFiles: values.documentFiles,
      };

      if (isEditMode) {
        await updateDocumentMutation.mutateAsync({
          id: companyDocument._id,
          ...payload,
        });
      } else {
        await createDocumentMutation.mutateAsync(payload);
      }

      resetFilters?.();
      onClose();
    } catch (error) {
      console.error('Company document operation failed:', error);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="sm:max-w-[740px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {isEditMode ? 'Edit' : 'Add'} Company Document
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form
            onSubmit={form.handleSubmit(handleSubmit)}
            className="space-y-5"
          >
            {/* Name & Type */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-12 sm:col-span-7">
                <FormField
                  control={control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Name <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter Document Name"
                          {...field}
                          onChange={(e) => {
                            const nextName = e.target.value;
                            field.onChange(nextName);
                            const autoAlt = createImageAlt(nextName);
                            (form.getValues('documentFiles') || []).forEach(
                              (row, idx) => {
                                if (!row?.removed && !row?.altEdited) {
                                  setValue(
                                    `documentFiles.${idx}.imageAlt`,
                                    autoAlt,
                                  );
                                }
                              },
                            );
                          }}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-12 sm:col-span-5">
                <FormField
                  control={control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Type <span className="text-red-500">*</span>
                      </FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        value={field.value}
                        disabled={isLoading}
                      >
                        <FormControl>
                          <SelectTrigger>
                            <SelectValue placeholder="Select Type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {COMPANY_DOCUMENT_TYPES.map((item) => (
                            <SelectItem key={item.value} value={item.value}>
                              {item.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Sequence & Date */}
            <div className="grid grid-cols-12 gap-4">
              <div className="col-span-6">
                <FormField
                  control={control}
                  name="sequence"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        Sequence <span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          min={1}
                          max={999}
                          placeholder="Enter Sequence"
                          disabled={isLoading}
                          onInput={(e) => {
                            e.target.value = e.target.value.replace(/\D/g, '');
                          }}
                          onChange={(e) => {
                            const raw = e.target.value;
                            field.onChange(raw === '' ? '' : Number(raw));
                          }}
                          onBlur={field.onBlur}
                          name={field.name}
                          ref={field.ref}
                          value={
                            field.value === 0 || field.value === ''
                              ? ''
                              : field.value
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <div className="col-span-6">
                <FormField
                  control={control}
                  name="date"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date</FormLabel>
                      <FormControl>
                        <Input
                          type="date"
                          min={new Date(
                            Date.now() -
                              new Date().getTimezoneOffset() * 60000,
                          )
                            .toISOString()
                            .split('T')[0]}
                          {...field}
                          disabled={isLoading}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>

            {/* Document Files (multiple rows: file or cover image, at least one required per row) */}
            <div className="border rounded-md shadow-sm p-4">
              <div className="flex items-center justify-between mb-1">
                <div>
                  <h3 className="text-md font-medium text-mono">
                    Document Files <span className="text-red-500">*</span>
                  </h3>
                  <p className="text-xs text-muted-foreground">
                    Upload a document file, a cover image, or both (at least one
                    is required per row).
                  </p>
                </div>
                {/* <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddRow}
                  disabled={isLoading}
                  className="flex items-center gap-2 shrink-0"
                >
                  <PlusCircle className="h-4 w-4" />
                  Add New
                </Button> */}
              </div>

              <div className="flex flex-col gap-4 mt-4">
                {visibleFieldIndexes.map((index) => {
                  const field = fields[index];
                  const row = documentFiles[index] || {};
                  const displayName =
                    !row.removeFile && row.fileName
                      ? row.isExisting && !row.file
                        ? extractFileName(row.fileName)
                        : row.fileName
                      : null;
                  const preview = getImagePreview(index);

                  return (
                    <div
                      key={field.id}
                      className="border rounded-md p-4 bg-gray-50/70 space-y-3"
                    >
                      <div className="grid grid-cols-1 gap-5 md:grid-cols-12 items-center">
                        {/* LEFT: Cover Image (Testimonial style) */}
                        <div className="md:col-span-4 flex flex-col items-center gap-2">
                          <FormLabel className="text-sm font-medium">
                            Cover Image
                          </FormLabel>
                          <div className="relative">
                            <Avatar
                              className={`h-24 w-24 rounded-lg bg-gray-100 border ${
                                preview || isLoading ? '' : 'cursor-pointer'
                              }`}
                              onClick={
                                preview || isLoading
                                  ? undefined
                                  : () => handleCoverImageUpload(index)
                              }
                            >
                              <AvatarImage
                                src={preview || undefined}
                                alt={row.imageAlt || 'Cover image'}
                                className="rounded-lg object-cover"
                              />
                              <AvatarFallback className="bg-gray-100 rounded-lg">
                                <Image className="h-9 w-9 text-gray-400" />
                              </AvatarFallback>
                            </Avatar>

                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="absolute -right-1 -top-1 h-6 w-6 rounded-full bg-white p-0 border shadow-sm"
                              onClick={
                                preview
                                  ? () => handleRemoveCoverImage(index)
                                  : () => handleCoverImageUpload(index)
                              }
                              disabled={isLoading}
                              aria-label={
                                preview
                                  ? 'Remove cover image'
                                  : 'Upload cover image'
                              }
                            >
                              {preview ? (
                                <X className="h-3 w-3" />
                              ) : (
                                <Pencil className="h-3 w-3" />
                              )}
                            </Button>
                          </div>
                          <p className="text-center text-xs text-muted-foreground">
                            Click the icon to {preview ? 'remove' : 'upload'} a
                            photo.
                          </p>
                        </div>

                        {/* RIGHT: Document File & Cover Image Alt */}
                        <div className="md:col-span-8 space-y-4">
                          <div>
                            <FormLabel className="text-sm font-medium">
                              Document File
                            </FormLabel>
                            <div className="flex items-center gap-2 mt-1.5">
                              <div className="flex-1 min-w-0">
                                {displayName ? (
                                  <div className="flex items-center justify-between gap-2 px-3 py-2 border rounded-md bg-white">
                                    <div className="flex items-center gap-2 min-w-0">
                                      <FileText className="h-4 w-4 text-red-500 shrink-0" />
                                      <span className="text-sm truncate">
                                        {displayName}
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1 shrink-0">
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6"
                                        onClick={() => handleFileUpload(index)}
                                        disabled={isLoading}
                                        title="Replace file"
                                      >
                                        <Pencil className="h-3.5 w-3.5" />
                                      </Button>
                                      <Button
                                        type="button"
                                        variant="ghost"
                                        size="icon"
                                        className="h-6 w-6 text-red-500 hover:text-red-700"
                                        onClick={() => handleRemoveFile(index)}
                                        disabled={isLoading}
                                        title="Remove file"
                                      >
                                        <X className="h-3.5 w-3.5" />
                                      </Button>
                                    </div>
                                  </div>
                                ) : (
                                  <Button
                                    type="button"
                                    variant="outline"
                                    className="w-full justify-start bg-white"
                                    disabled={isLoading}
                                    onClick={() => handleFileUpload(index)}
                                  >
                                    <FileText className="mr-2 h-4 w-4" />
                                    Choose PDF file
                                  </Button>
                                )}
                              </div>

                              <Button
                                type="button"
                                variant="ghost"
                                size="icon"
                                disabled={!canRemoveRows || isLoading}
                                className="shrink-0 text-red-500 hover:text-red-700 hover:bg-red-50 disabled:text-gray-300 disabled:hover:bg-transparent"
                                onClick={() => handleRemoveRow(index)}
                                title={
                                  !canRemoveRows
                                    ? 'At least one row is required'
                                    : 'Remove row'
                                }
                              >
                                <Trash className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>

                          <div>
                            <FormLabel className="text-sm font-medium">
                              Cover Image Alt
                            </FormLabel>
                            <Input
                              placeholder="Cover image alt text"
                              value={row.imageAlt || ''}
                              onChange={(e) => {
                                setValue(
                                  `documentFiles.${index}.altEdited`,
                                  e.target.value.trim() !== '',
                                );
                                setValue(
                                  `documentFiles.${index}.imageAlt`,
                                  e.target.value,
                                );
                              }}
                              disabled={isLoading}
                              className="mt-1.5 text-sm bg-white"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {(form.formState.errors.documentFiles?.message ||
                form.formState.errors.documentFiles?.root?.message) && (
                <p className="text-sm text-red-500 mt-3">
                  {form.formState.errors.documentFiles?.message ||
                    form.formState.errors.documentFiles?.root?.message}
                </p>
              )}
            </div>

            {/* Description */}
            <FormField
              control={control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter description"
                      className="min-h-[80px]"
                      maxLength={1000}
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <DialogFooter className="mt-6">
              <DialogClose asChild>
                <Button
                  type="button"
                  variant="outline"
                  disabled={isLoading}
                  className="min-w-[74px]"
                >
                  Cancel
                </Button>
              </DialogClose>
              {canAdd && !isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Adding...' : 'Add'}
                </Button>
              )}
              {canUpdate && isEditMode && (
                <Button
                  type="submit"
                  disabled={!form.formState.isValid || isLoading}
                  className="min-w-[74px]"
                >
                  {isLoading && (
                    <Spinner className="mr-2 h-4 w-4 animate-spin" />
                  )}
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              )}
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default DocumentFormModal;
