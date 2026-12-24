'use client';

import { useEffect, useState } from 'react';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import {
  useCreateBranding,
  useUpdateBranding,
} from '@/data/branding-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import { Image as ImageIcon, Pencil, X } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import {
  DEFAULT_BRANDING,
  isValidHex,
  normalizeHex,
} from '@/lib/branding';
import { resolveFileUrl } from '@/lib/upload';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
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
import { BrandingSchema } from '../schemas/brandingSchema';

const IMAGE_FIELDS = [
  {
    name: 'loginLogo',
    remove: 'removeLoginLogo',
    label: 'Login Logo',
  },
  {
    name: 'loginBgImage',
    remove: 'removeLoginBgImage',
    label: 'Login Background Image',
  },
  {
    name: 'sidebarLogo',
    remove: 'removeSidebarLogo',
    label: 'Sidebar Logo',
  },
  {
    name: 'smallSidebarLogo',
    remove: 'removeSmallSidebarLogo',
    label: 'Small Sidebar Logo',
  },
  {
    name: 'favicon',
    remove: 'removeFavicon',
    label: 'Favicon',
  },
];

const ACCEPT =
  '.jpg,.jpeg,.webp,.png,.svg,.ico,image/jpeg,image/webp,image/png,image/svg+xml,image/x-icon,image/vnd.microsoft.icon';

const EMPTY_VALUES = {
  name: '',
  sidebarBgColor: DEFAULT_BRANDING.sidebarBgColor,
  sidebarTextColor: DEFAULT_BRANDING.sidebarTextColor,
  status: 'inactive',
  loginLogo: null,
  loginBgImage: null,
  sidebarLogo: null,
  smallSidebarLogo: null,
  favicon: null,
  removeLoginLogo: false,
  removeLoginBgImage: false,
  removeSidebarLogo: false,
  removeSmallSidebarLogo: false,
  removeFavicon: false,
  googleAnalytics4: '',
  metaPixel: '',
  googleTagManager: '',
};

const EMPTY_PREVIEWS = {
  loginLogo: null,
  loginBgImage: null,
  sidebarLogo: null,
  smallSidebarLogo: null,
  favicon: null,
};

const HexColorField = ({ label, value, onChange, disabled }) => {
  const [draft, setDraft] = useState(value);

  useEffect(() => setDraft(value), [value]);

  const handleText = (e) => {
    let next = e.target.value.trim();
    if (next && !next.startsWith('#')) next = `#${next}`;
    if (!/^#[0-9a-fA-F]{0,6}$/.test(next)) return;
    setDraft(next);
    if (isValidHex(next)) onChange(next.toLowerCase());
  };

  return (
    <div className="space-y-2">
      <FormLabel>
        {label} <span className="text-red-500">*</span>
      </FormLabel>
      <div className="flex items-center gap-3">
        <input
          type="color"
          aria-label={label}
          value={isValidHex(value) ? value : '#000000'}
          onChange={(e) => onChange(e.target.value.toLowerCase())}
          disabled={disabled}
          className="h-10 w-full min-w-0 cursor-pointer rounded-md border border-input bg-background p-1 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <Input
          value={draft}
          onChange={handleText}
          onBlur={() => setDraft(value)}
          placeholder="#000000"
          maxLength={7}
          disabled={disabled}
          className="w-28 shrink-0 font-mono uppercase"
          noAutoCapitalize
        />
      </div>
    </div>
  );
};

const ImagePicker = ({
  label,
  preview,
  disabled,
  onPick,
  onRemove,
}) => {
  const hasImage = Boolean(preview);

  return (
    <div className="flex flex-col items-center gap-1.5">
      <span className="text-sm font-medium text-foreground">{label}</span>
      <div className="relative">
        <div
          role="button"
          tabIndex={0}
          onClick={hasImage || disabled ? undefined : onPick}
          onKeyDown={(e) => {
            if (!hasImage && !disabled && e.key === 'Enter') onPick();
          }}
          className={`flex h-24 w-40 items-center justify-center overflow-hidden rounded-lg border border-dashed border-input bg-gray-100 ${
            hasImage || disabled ? '' : 'cursor-pointer hover:border-primary'
          }`}
        >
          {hasImage ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={preview}
              alt={label}
              className="max-h-full max-w-full object-contain p-2"
            />
          ) : (
            <ImageIcon className="h-9 w-9 text-gray-400" />
          )}
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="absolute -top-2 -right-2 h-6 w-6 rounded-full border bg-white p-0"
          onClick={hasImage ? onRemove : onPick}
          disabled={disabled}
        >
          {hasImage ? (
            <X className="h-3 w-3" />
          ) : (
            <Pencil className="h-3 w-3" />
          )}
        </Button>
      </div>
    </div>
  );
};

const BrandingFormModal = ({
  open,
  onClose,
  onSuccess,
  branding,
  mode = 'add',
}) => {
  const [previews, setPreviews] = useState(EMPTY_PREVIEWS);

  const isEditMode = mode === 'edit';
  const createMutation = useCreateBranding();
  const updateMutation = useUpdateBranding();
  const isLoading = createMutation.isPending || updateMutation.isPending;

  const form = useForm({
    resolver: zodResolver(BrandingSchema),
    defaultValues: EMPTY_VALUES,
    mode: 'onChange',
  });

  useEffect(() => {
    if (!open) return;

    if (isEditMode && branding) {
      form.reset({
        ...EMPTY_VALUES,
        name: branding.name || '',
        sidebarBgColor:
          normalizeHex(branding.sidebarBgColor) ||
          DEFAULT_BRANDING.sidebarBgColor,
        sidebarTextColor:
          normalizeHex(branding.sidebarTextColor) ||
          DEFAULT_BRANDING.sidebarTextColor,
        status: branding.isActive ? 'active' : 'inactive',
        googleAnalytics4: branding.googleAnalytics4 || '',
        metaPixel: branding.metaPixel || '',
        googleTagManager: branding.googleTagManager || '',
      });
      setPreviews({
        loginLogo: resolveFileUrl(branding.loginLogo) || null,
        loginBgImage: resolveFileUrl(branding.loginBgImage) || null,
        sidebarLogo: resolveFileUrl(branding.sidebarLogo) || null,
        smallSidebarLogo: resolveFileUrl(branding.smallSidebarLogo) || null,
        favicon: resolveFileUrl(branding.favicon) || null,
      });
    } else {
      form.reset(EMPTY_VALUES);
      setPreviews(EMPTY_PREVIEWS);
    }
    form.clearErrors();
  }, [open, branding, isEditMode, form]);

  const showImageError = (message) =>
    toast.custom(
      () => (
        <Alert variant="mono" icon="destructive" close={false}>
          <AlertIcon>
            <RiErrorWarningFill />
          </AlertIcon>
          <AlertTitle>{message}</AlertTitle>
        </Alert>
      ),
      { position: TOASTER_POSITION },
    );

  const handlePick = (field) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = ACCEPT;
    input.onchange = (e) => {
      const file = e.target.files?.[0];
      if (!file) return;

      if (file.size > FILE_SIZES.IMAGE) {
        showImageError(`${field.label} ${FILE_MESSAGES.IMAGE}`);
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () =>
        setPreviews((prev) => ({ ...prev, [field.name]: reader.result }));
      reader.readAsDataURL(file);

      form.setValue(field.name, file, { shouldValidate: true });
      form.setValue(field.remove, false, { shouldValidate: true });
    };
    input.click();
  };

  const handleRemove = (field) => {
    setPreviews((prev) => ({ ...prev, [field.name]: null }));
    form.setValue(field.name, null, { shouldValidate: true });
    form.setValue(field.remove, Boolean(isEditMode && branding?.[field.name]), {
      shouldValidate: true,
    });
  };

  const handleSubmit = async (values) => {
    try {
      const result = isEditMode
        ? await updateMutation.mutateAsync({ id: branding._id, ...values })
        : await createMutation.mutateAsync(values);
      onSuccess?.(result?.data);
      onClose();
    } catch (error) {
      console.error('Operation failed:', error);
    }
  };

  const lockStatus = isEditMode && branding?.isActive;

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-[680px]">
        <DialogHeader>
          <DialogTitle>{isEditMode ? 'Edit' : 'Add'} Branding</DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-5">
            <div className="grid grid-cols-12 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem className="col-span-8">
                    <FormLabel>
                      Name <span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="e.g. Default Theme"
                        {...field}
                        disabled={isLoading}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="status"
                render={({ field }) => (
                  <FormItem className="col-span-4">
                    <FormLabel>
                      Status <span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      value={field.value}
                      disabled={isLoading || lockStatus}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="active">Active</SelectItem>
                        <SelectItem value="inactive">Inactive</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            {/* <p className="-mt-3 text-xs text-muted-foreground">
              Only one branding is active at a time. Activating this one
              deactivates the others.
            </p> */}

            {/* SIDEBAR COLORS */}
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField
                control={form.control}
                name="sidebarBgColor"
                render={({ field }) => (
                  <FormItem>
                    <HexColorField
                      label="Sidebar Background"
                      value={field.value}
                      onChange={(value) =>
                        form.setValue('sidebarBgColor', value, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      disabled={isLoading}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="sidebarTextColor"
                render={({ field }) => (
                  <FormItem>
                    <HexColorField
                      label="Sidebar Text"
                      value={field.value}
                      onChange={(value) =>
                        form.setValue('sidebarTextColor', value, {
                          shouldValidate: true,
                          shouldDirty: true,
                        })
                      }
                      disabled={isLoading}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* IMAGES (ALL OPTIONAL) */}
            <div className="grid grid-cols-1 justify-items-center gap-5 sm:grid-cols-2 md:grid-cols-3">
              {IMAGE_FIELDS.map((field) => (
                <ImagePicker
                  key={field.name}
                  label={field.label}
                  preview={previews[field.name]}
                  disabled={isLoading}
                  onPick={() => handlePick(field)}
                  onRemove={() => handleRemove(field)}
                />
              ))}
            </div>

            {isEditMode && (
              <>
                <hr className="border-border" />
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <FormField
                    control={form.control}
                    name="googleAnalytics4"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Google Analytics 4</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. G-XXXXXXXXXX"
                            noAutoCapitalize
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="metaPixel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Meta Pixel</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter Meta Pixel ID"
                            noAutoCapitalize
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="googleTagManager"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Google Tag Manager</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g. GTM-XXXXXXX"
                            noAutoCapitalize
                            {...field}
                            disabled={isLoading}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </>
            )}

            <DialogFooter>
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
              <Button
                type="submit"
                className="min-w-[74px]"
                disabled={!form.formState.isValid || isLoading}
              >
                {isLoading && <Spinner className="mr-2 h-4 w-4" />}
                {isLoading
                  ? isEditMode
                    ? 'Saving...'
                    : 'Adding...'
                  : isEditMode
                    ? 'Save Changes'
                    : 'Add'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
};

export default BrandingFormModal;
