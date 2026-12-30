'use client';

import * as React from 'react';
import { useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { FILE_MESSAGES, FILE_SIZES } from '@/constants/fileConstants';
import { fetchPackageForAdd, updatePackage } from '@/data/package-api';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiErrorWarningFill } from '@remixicon/react';
import {
  Check,
  ChevronDown,
  ImageIcon,
  Pencil,
  Plus,
  Trash,
  X,
} from 'lucide-react';
import { Controller, useFieldArray, useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { TOASTER_POSITION } from '@/config/settings.config';
import { cn } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Command,
  CommandGroup,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PackageFormSchema } from '../schemas/schema';
import { usePermission } from '@/hooks/use-permission';

// Status options
const statusOptions = [
  { label: 'Active', value: true },
  { label: 'Inactive', value: false },
];

const PackageEditForm = ({ initialData }) => {
  const [currentTab, setCurrentTab] = useState('basic');
  const [statusOpen, setStatusOpen] = useState(false);
  const [imagePreview, setImagePreview] = useState(null); // Initialize as null
  const [services, setServices] = useState([]);
  const router = useRouter();
  const params = useParams();
  const coverImageRef = useRef(null);

  const {
    register,
    handleSubmit,
    control,
    trigger,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(PackageFormSchema),
    mode: 'onSubmit',
    defaultValues: {
      image: null,
      name: '',
      status: true,
      ranking: '',
      studioCommission: '',
      freelancerCommission: '',
      freeTrialDuration: '',
      tenures: [
        {
          duration: '',
          mrpStudio: '',
          discountPriceStudio: '',
          minPriceCapStudio: '',
          mrpFreelancer: '',
          discountPriceFreelancer: '',
          minPriceCapFreelancer: '',
        },
      ],
      services: [],
      removeImage: false,
    },
  });

  // ── RBAC ──────────────────────────────────────────────────
  const { permissions } = usePermission();

  const canUpdate = permissions.includes('update-generalmanagement-packages');

  const baseURL = process.env.NEXT_PUBLIC_API_URL?.replace('/admin', '');

  // Fetch services and initialize form
  useEffect(() => {
    const loadServices = async () => {
      try {
        const data = await fetchPackageForAdd();
        const fetchedServices = data.services || [];
        setServices(fetchedServices);

        const initialServiceIds = initialData?.services || [];
        const disabledServiceIds = fetchedServices
          .filter((service) => service.isDisabled)
          .map((service) => service._id);
        const initialServices = [
          ...new Set([...initialServiceIds, ...disabledServiceIds]),
        ];

        // Reset form with initial data
        reset({
          name: initialData?.name || '',
          status: initialData?.status ?? true,
          ranking: initialData?.ranking?.toString() || '',
          studioCommission: initialData?.studioCommission?.toString() || '',
          freelancerCommission:
            initialData?.freelancerCommission?.toString() || '',
          freeTrialDuration: initialData?.freeTrialDuration?.toString() || '',
          tenures: initialData?.tenures?.map((t) => ({
            duration: t.duration?.toString() || '',
            mrpStudio: t.mrpStudio?.toString() || '',
            discountPriceStudio: t.discountPriceStudio?.toString() || '',
            minPriceCapStudio: t.minPriceCapStudio?.toString() || '',
            mrpFreelancer: t.mrpFreelancer?.toString() || '',
            discountPriceFreelancer:
              t.discountPriceFreelancer?.toString() || '',
            minPriceCapFreelancer: t.minPriceCapFreelancer?.toString() || '',
          })) || [
              {
                duration: '',
                mrpStudio: '',
                discountPriceStudio: '',
                minPriceCapStudio: '',
                mrpFreelancer: '',
                discountPriceFreelancer: '',
                minPriceCapFreelancer: '',
              },
            ],
          services: initialServices,
          removeImage: false, // Explicitly initialize removeImage
        });

        // Set initial image preview
        if (initialData?.image) {
          const fullImageUrl = initialData.image.startsWith('http')
            ? initialData.image
            : `${initialData.image}`;
          setImagePreview(fullImageUrl);
        } else {
          setImagePreview(null);
        }
      } catch (error) {
        console.error('Failed to fetch services:', error);
        toast.custom(
          () => (
            <Alert variant="mono" icon="info">
              <AlertIcon>
                <RiErrorWarningFill />
              </AlertIcon>
              <AlertTitle>
                Failed to load services. Please try again.
              </AlertTitle>
            </Alert>
          ),
          { position: TOASTER_POSITION },
        );
      }
    };
    loadServices();
  }, [initialData, reset, baseURL]);

  const {
    fields: tenureFields,
    append: appendTenure,
    remove: removeTenure,
  } = useFieldArray({ control, name: 'tenures' });

  const imageFile = watch('image');
  const removeImage = watch('removeImage');

  // Handle image preview and removeImage state
  useEffect(() => {
    if (imageFile && imageFile.length > 0) {
      const file = imageFile[0];
      const url = URL.createObjectURL(file);
      setImagePreview(url);
      setValue('removeImage', false); // Reset removeImage when a new image is uploaded
      return () => {
        URL.revokeObjectURL(url);
      };
    } else if (removeImage) {
      setImagePreview(null); // Clear preview if image is removed
    } else if (initialData?.image) {
      const fullImageUrl = initialData.image.startsWith('http')
        ? initialData.image
        : `${initialData.image}`;
      setImagePreview(fullImageUrl); // Show initial image if not removed
    } else {
      setImagePreview(null);
    }
  }, [imageFile, removeImage, initialData, baseURL, setValue]);

  useEffect(() => {
    if (errors.services) {
      toast.custom(
        () => (
          <Alert variant="mono" icon="info">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>{errors.services.message}</AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    }
  }, [errors.services]);

  const handleNextTab = async () => {
    const basicFields = [
      'image',
      'name',
      'status',
      'ranking',
      'studioCommission',
      'freelancerCommission',
      'freeTrialDuration',
      'tenures',
    ];
    const isBasicTabValid = await trigger(basicFields);
    if (isBasicTabValid) {
      setCurrentTab('services');
    } else {
      toast.custom(
        () => (
          <Alert variant="mono" icon="info">
            <AlertIcon>
              <RiErrorWarningFill />
            </AlertIcon>
            <AlertTitle>
              Please fill out all required fields and fix any errors in the form
              before proceeding.
            </AlertTitle>
          </Alert>
        ),
        { position: TOASTER_POSITION },
      );
    }
  };

  const handlePrevTab = () => setCurrentTab('basic');
  const handleCancel = () => router.push('/packages');

  const onSubmit = async (data) => {
    try {
      const formData = {
        id: params.packageId,
        image: data.image && data.image[0] ? data.image[0] : null,
        removeImage: data.removeImage || false,
        name: data.name,
        status: data.status.toString(),
        ranking: data.ranking,
        studioCommission: data.studioCommission,
        freelancerCommission: data.freelancerCommission,
        freeTrialDuration: data.freeTrialDuration,
        tenures: JSON.stringify(data.tenures),
        services: JSON.stringify(data.services),
      };
      console.log('Submitting form data:', formData);

      await updatePackage(formData);
      router.push('/packages');
    } catch (error) {
      console.error('Update package error:', error);
      // toast.custom(
      //   () => (
      //     <Alert variant="mono" icon="info">
      //       <AlertIcon>
      //         <RiErrorWarningFill />
      //       </AlertIcon>
      //       <AlertTitle>Failed to update package. Please try again.</AlertTitle>
      //     </Alert>
      //   ),
      //   { position: TOASTER_POSITION },
      // );
    }
  };

  const validateStudioFields = (index) =>
    trigger([
      `tenures.${index}.mrpStudio`,
      `tenures.${index}.discountPriceStudio`,
      `tenures.${index}.minPriceCapStudio`,
    ]);

  const validateFreelancerFields = (index) =>
    trigger([
      `tenures.${index}.mrpFreelancer`,
      `tenures.${index}.discountPriceFreelancer`,
      `tenures.${index}.minPriceCapFreelancer`,
    ]);

  const preventNegativeInput = (e) => {
    if (e.key === '-' || e.key === 'e') e.preventDefault();
  };

  const handleImageRemove = () => {
    setValue('image', null, { shouldValidate: true, shouldDirty: true });
    setValue('removeImage', true, { shouldValidate: true, shouldDirty: true });
    setImagePreview(null);
    if (coverImageRef.current) {
      coverImageRef.current.value = '';
    }
  };

  return (
    <form
      id="package-form"
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-6"
      disabled={isSubmitting}
    >
      <Tabs value={currentTab} onValueChange={setCurrentTab}>
        <TabsList variant="line" size="lg">
          <TabsTrigger value="basic" disabled>
            Basic Details
          </TabsTrigger>
          <TabsTrigger value="services" disabled>
            Services
          </TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="p-4">
          <div className="grid grid-cols-12 gap-4">
            {/* Image Upload */}
            <div className="col-span-4 rounded-lg border shadow-sm p-4">
              <div className="flex flex-col items-center space-y-2">
                <div className="relative">
                  <div
                    className="h-30 w-30 cursor-pointer rounded-lg overflow-hidden border bg-gray-100 dark:bg-gray-800 flex items-center justify-center"
                    onClick={() =>
                      !imagePreview && coverImageRef.current?.click()
                    }
                  >
                    {imagePreview ? (
                      <img
                        src={imagePreview}
                        alt="Package Image Preview"
                        className="h-full w-full object-cover"
                        onError={() => console.error('Image failed to load')}
                      />
                    ) : (
                      <ImageIcon className="h-8 w-8 text-gray-400" />
                    )}
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="absolute -top-1 -right-1 h-6 w-6 rounded-full p-0 bg-white border"
                    onClick={
                      imagePreview
                        ? handleImageRemove
                        : () => coverImageRef.current?.click()
                    }
                  >
                    {imagePreview ? (
                      <X className="h-3 w-3" />
                    ) : (
                      <Pencil className="h-3 w-3" />
                    )}
                  </Button>
                </div>

                <p className="text-xs text-muted-foreground text-center">
                  Click to {imagePreview ? 'remove' : 'upload'} image
                </p>
              </div>

              <Input
                type="file"
                accept="image/*"
                hidden
                {...register('image', {
                  validate: (fileList) => {
                    const file = fileList?.[0];
                    if (!file) return true;
                    if (file.size > FILE_SIZES.IMAGE) {
                      return FILE_MESSAGES.IMAGE;
                    }
                    return true;
                  },
                })}
                ref={(e) => {
                  register('image').ref(e);
                  coverImageRef.current = e;
                }}
                onChange={(e) => {
                  const file = e.target.files?.[0];

                  if (file && file.size <= FILE_SIZES.IMAGE) {
                    const url = URL.createObjectURL(file);
                    setImagePreview(url);

                    register('image').onChange(e);

                    setValue('removeImage', false, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });

                    trigger('image');
                  } else if (file) {
                    toast.custom(
                      () => (
                        <Alert variant="mono" icon="destructive" close={false}>
                          <AlertIcon>
                            <RiErrorWarningFill />
                          </AlertIcon>
                          <AlertTitle>Image {FILE_MESSAGES.IMAGE}</AlertTitle>
                        </Alert>
                      ),
                      { position: TOASTER_POSITION },
                    );

                    setImagePreview(null);
                    e.target.value = '';

                    setValue('image', null, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });

                    trigger('image');
                  }
                }}
              />

              {errors.image && (
                <p className="text-sm text-red-500 mt-2 text-center">
                  {errors.image.message}
                </p>
              )}
            </div>

            {/* Basic Details */}
            <div className="col-span-8 rounded-lg border shadow-sm p-4">
              <div className="grid grid-cols-1 gap-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="flex flex-col gap-2">
                    <Label required htmlFor="name">
                      Package Name
                    </Label>
                    <Input
                      id="name"
                      type="text"
                      {...register('name')}
                      placeholder="Enter Package Name"
                      onKeyUp={() => trigger('name')}
                    />
                    {errors.name && (
                      <p className="text-sm text-red-500">
                        {errors.name.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label required htmlFor="ranking">
                      Ranking
                    </Label>
                    <Input
                      id="ranking"
                      type="number"
                      {...register('ranking', {})}
                      placeholder="Enter Ranking"
                      min="1"
                      onKeyDown={preventNegativeInput}
                      onKeyUp={() => trigger('ranking')}
                    />
                    {errors.ranking && (
                      <p className="text-sm text-red-500">
                        {errors.ranking.message}
                      </p>
                    )}
                  </div>

                  <div className="flex flex-col gap-2">
                    <Label htmlFor="status">Status</Label>
                    <Controller
                      id="status"
                      name="status"
                      control={control}
                      render={({ field }) => (
                        <Popover open={statusOpen} onOpenChange={setStatusOpen}>
                          <PopoverTrigger asChild>
                            <Button
                              variant="outline"
                              role="combobox"
                              className={cn(
                                'w-full justify-between',
                                field.value === undefined &&
                                'text-muted-foreground',
                              )}
                            >
                              {field.value !== undefined
                                ? statusOptions.find(
                                  (opt) => opt.value === field.value,
                                )?.label
                                : 'Select Status'}
                              <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                            </Button>
                          </PopoverTrigger>
                          <PopoverContent className="w-[200px] p-0">
                            <Command>
                              <CommandList>
                                <CommandGroup>
                                  {statusOptions.map((opt) => (
                                    <CommandItem
                                      value={opt.label}
                                      key={String(opt.value)}
                                      onSelect={() => {
                                        field.onChange(opt.value);
                                        setStatusOpen(false);
                                        trigger('status');
                                      }}
                                    >
                                      <Check
                                        className={cn(
                                          'mr-2 h-4 w-4 text-primary',
                                          opt.value === field.value
                                            ? 'opacity-100'
                                            : 'opacity-0',
                                        )}
                                      />
                                      {opt.label}
                                    </CommandItem>
                                  ))}
                                </CommandGroup>
                              </CommandList>
                            </Command>
                          </PopoverContent>
                        </Popover>
                      )}
                    />
                    {errors.status && (
                      <p className="text-sm text-red-500">
                        {errors.status.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  {' '}
                  <div className="flex flex-col gap-2">
                    <Label required htmlFor="studioCommission">
                       Somewhr Commission (For Studio)
                    </Label>
                    <div className="flex rounded-md shadow-sm">
                      <Input
                        id="studioCommission"
                        type="number"
                        {...register('studioCommission', {})}
                        placeholder="Enter Percent"
                        min="0"
                        max="100"
                        onKeyDown={preventNegativeInput}
                        onKeyUp={() => trigger('studioCommission')}
                      />
                      <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 bg-gray-50 text-gray-500 text-sm">
                        %
                      </span>
                    </div>
                    {errors.studioCommission && (
                      <p className="text-sm text-red-500">
                        {errors.studioCommission.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label required htmlFor="freelancerCommission">
                      Somewhr Commission (For Freelancer)
                    </Label>
                    <div className="flex rounded-md shadow-sm">
                      <Input
                        id="freelancerCommission"
                        type="number"
                        {...register('freelancerCommission', {})}
                        placeholder="Enter Percent"
                        min="0"
                        max="100"
                        onKeyDown={preventNegativeInput}
                        onKeyUp={() => trigger('freelancerCommission')}
                      />
                      <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 bg-gray-50 text-gray-500 text-sm">
                        %
                      </span>
                    </div>
                    {errors.freelancerCommission && (
                      <p className="text-sm text-red-500">
                        {errors.freelancerCommission.message}
                      </p>
                    )}
                  </div>
                  <div className="flex flex-col gap-2">
                    <Label required htmlFor="freeTrialDuration">
                      Free Trial Duration
                    </Label>
                    <div className="flex rounded-md shadow-sm">
                      <Input
                        id="freeTrialDuration"
                        type="number"
                        {...register('freeTrialDuration', {})}
                        placeholder="Enter Free Trial Duration"
                        min="0"
                        max="100"
                        onKeyDown={preventNegativeInput}
                        onKeyUp={() => trigger('freeTrialDuration')}
                      />
                      <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 bg-gray-50 text-gray-500 text-sm">
                        Days
                      </span>
                    </div>
                    {errors.freeTrialDuration && (
                      <p className="text-sm text-red-500">
                        {errors.freeTrialDuration.message}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="col-span-12 rounded-lg border shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-md text-mono font-medium">Tenures</h3>
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    appendTenure({
                      duration: '',
                      mrpStudio: '',
                      discountPriceStudio: '',
                      minPriceCapStudio: '',
                      mrpFreelancer: '',
                      discountPriceFreelancer: '',
                      minPriceCapFreelancer: '',
                    })
                  }
                >
                  <Plus className="mr-2 h-4 w-4" /> Add More
                </Button>
              </div>

              <div className="grid grid-cols-1 gap-4">
                {tenureFields.map((field, index) => (
                  <div
                    key={field.id}
                    className="border p-4 rounded-md relative space-y-4"
                  >
                    <Button
                      type="button"
                      variant="outline"
                      className="absolute top-2 right-2 h-7 w-7"
                      onClick={() => removeTenure(index)}
                      disabled={tenureFields.length === 1}
                    >
                      <Trash className="h-4 w-4" />
                    </Button>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="flex flex-col gap-2">
                        <Label required htmlFor={`tenures.${index}.duration`}>
                          Duration
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <Input
                            id={`tenures.${index}.duration`}
                            type="number"
                            {...register(`tenures.${index}.duration`, {})}
                            placeholder="Enter Duration, Eg: 15"
                            min="1"
                            onKeyDown={preventNegativeInput}
                            className="rounded-r-none"
                            onKeyUp={() => trigger(`tenures.${index}.duration`)}
                          />
                          <span className="inline-flex items-center px-3 rounded-r-md border border-l-0 bg-gray-50 text-gray-500 text-sm">
                            Days
                          </span>
                        </div>
                        {errors.tenures?.[index]?.duration && (
                          <p className="text-sm text-red-500">
                            {errors.tenures[index].duration.message}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-3 gap-4">
                      {/* Studio Price */}
                      <div className="flex flex-col gap-2">
                        <Label required htmlFor={`tenures.${index}.mrpStudio`}>
                          Studio Price
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.mrpStudio`}
                            type="number"
                            {...register(`tenures.${index}.mrpStudio`, {})}
                            placeholder="Enter Price, Eg: 1900"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            className="rounded-l-none"
                            onKeyUp={() => validateStudioFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.mrpStudio && (
                          <p className="text-sm text-red-500">
                            {errors.tenures[index].mrpStudio.message}
                          </p>
                        )}
                      </div>

                      {/* Studio Discount Price */}
                      <div className="flex flex-col gap-2">
                        <Label
                          required
                          htmlFor={`tenures.${index}.discountPriceStudio`}
                        >
                          Studio Discount Price
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.discountPriceStudio`}
                            type="number"
                            {...register(
                              `tenures.${index}.discountPriceStudio`,
                              {},
                            )}
                            placeholder="Enter Discount Price, Eg: 1700"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            onKeyUp={() => validateStudioFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.discountPriceStudio && (
                          <p className="text-sm text-red-500">
                            {errors.tenures[index].discountPriceStudio.message}
                          </p>
                        )}
                      </div>

                      {/* Studio Min Price Cap */}
                      <div className="flex flex-col gap-2">
                        <Label
                          required
                          htmlFor={`tenures.${index}.minPriceCapStudio`}
                        >
                          Studio Min Price Cap
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.minPriceCapStudio`}
                            type="number"
                            {...register(
                              `tenures.${index}.minPriceCapStudio`,
                              {},
                            )}
                            placeholder="Enter Min Price Cap, Eg: 1700"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            onKeyUp={() => validateStudioFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.minPriceCapStudio && (
                          <p className="text-sm text-red-500">
                            {errors.tenures[index].minPriceCapStudio.message}
                          </p>
                        )}
                      </div>

                      {/* Freelancer Price */}
                      <div className="flex flex-col gap-2">
                        <Label
                          required
                          htmlFor={`tenures.${index}.mrpFreelancer`}
                        >
                          Freelancer Price
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.mrpFreelancer`}
                            type="number"
                            {...register(`tenures.${index}.mrpFreelancer`, {})}
                            placeholder="Enter Freelancer Price, Eg: 1500"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            onKeyUp={() => validateFreelancerFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.mrpFreelancer && (
                          <p className="text-sm text-red-500">
                            {errors.tenures[index].mrpFreelancer.message}
                          </p>
                        )}
                      </div>

                      {/* Freelancer Discount Price */}
                      <div className="flex flex-col gap-2">
                        <Label
                          required
                          htmlFor={`tenures.${index}.discountPriceFreelancer`}
                        >
                          Freelancer Discount Price
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.discountPriceFreelancer`}
                            type="number"
                            {...register(
                              `tenures.${index}.discountPriceFreelancer`,
                              {},
                            )}
                            placeholder="Enter Freelancer Discount Price, Eg: 1300"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            onKeyUp={() => validateFreelancerFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.discountPriceFreelancer && (
                          <p className="text-sm text-red-500">
                            {
                              errors.tenures[index].discountPriceFreelancer
                                .message
                            }
                          </p>
                        )}
                      </div>

                      {/* Freelancer Min Price Cap */}
                      <div className="flex flex-col gap-2">
                        <Label
                          required
                          htmlFor={`tenures.${index}.minPriceCapFreelancer`}
                        >
                          Freelancer Min Price Cap
                        </Label>
                        <div className="flex rounded-md shadow-sm">
                          <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 bg-gray-50 text-gray-500 text-sm">
                            ₹
                          </span>
                          <Input
                            id={`tenures.${index}.minPriceCapFreelancer`}
                            type="number"
                            {...register(
                              `tenures.${index}.minPriceCapFreelancer`,
                              {},
                            )}
                            placeholder="Enter Min Price Cap, Eg: 1200"
                            min="0"
                            onKeyDown={preventNegativeInput}
                            onKeyUp={() => validateFreelancerFields(index)}
                          />
                        </div>
                        {errors.tenures?.[index]?.minPriceCapFreelancer && (
                          <p className="text-sm text-red-500">
                            {
                              errors.tenures[index].minPriceCapFreelancer
                                .message
                            }
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="sticky bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end">
            <Button type="button" onClick={handleNextTab}>
              Next
            </Button>
          </div>
        </TabsContent>

        <TabsContent value="services" className="p-4">
          <div className="border gap-4 p-4 rounded-md shadow-sm">
            <div className="max-h-96 overflow-y-auto p-3">
              <Controller
                id="services"
                name="services"
                control={control}
                render={({ field }) => (
                  <div className="grid grid-cols-3 gap-3">
                    {services.map((service) => (
                      <div
                        key={service._id}
                        className="flex items-center gap-2"
                      >
                        <Checkbox
                          id={`service-${service._id}`}
                          checked={
                            service.isDisabled ||
                            field.value.includes(service._id)
                          }
                          onCheckedChange={(checked) => {
                            if (!service.isDisabled) {
                              const newValue = checked
                                ? [...field.value, service._id]
                                : field.value.filter(
                                  (id) => id !== service._id,
                                );
                              field.onChange(newValue);
                              trigger('services');
                            }
                          }}
                          disabled={service.isDisabled || isSubmitting}
                          className={cn(service.isDisabled && 'opacity-50')}
                        />
                        <Label
                          htmlFor={`service-${service._id}`}
                          className={cn(service.isDisabled && 'text-gray-400')}
                        >
                          {service.name}
                        </Label>
                      </div>
                    ))}
                  </div>
                )}
              />
            </div>
          </div>

          <div className="sticky bottom-0 left-0 right-0 bg-white border-t p-4 flex justify-end gap-4">
            <Button
              type="button"
              onClick={handlePrevTab}
              className="min-w-[74px]"
              disabled={isSubmitting}
            >
              Previous
            </Button>
            {canUpdate && (
              <Button
                type="submit"
                disabled={isSubmitting}
                className="min-w-[74px]"
              >
                {isSubmitting ? 'Saving...' : 'Save Changes'}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={handleCancel}
              className="min-w-[74px]"
              disabled={isSubmitting}
            >
              Cancel
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </form>
  );
};

export default PackageEditForm;
