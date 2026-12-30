'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { RiCheckboxCircleFill } from '@remixicon/react';
import { Check, ChevronDown } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import { fetchLocations } from '@/lib/google-map-initializer';
import { cn } from '@/lib/utils';
import { Alert, AlertIcon, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Command, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from '@/components/ui/command';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { ScrollArea } from '@/components/ui/scroll-area';
import DynamicMapComponent from '@/components/maps/dynamic-map';
import { getAddressFromCoordinates } from '@/app/actions';
import SearchBarResults from './../common/search-bar-results';
import { useRouter } from 'next/navigation';
import { TOASTER_POSITION } from '@/config/settings.config';
import { useGetActiveStations } from '@/data/station-api';
import { useCreateBasti } from '@/data/basti-api';
import { useQueryClient } from '@tanstack/react-query';

const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().trim().min(1, 'Street address is required'),
  pinCode: z.string().trim().refine((val) => /^\d{6}$/.test(val), {
    message: 'Pin code must be exactly 6 digits',
  }),
  plusCode: z.string().trim().min(1, 'Plus code is required'),
  bastiName: z.string().trim().min(1, 'Basti name is required'),
  station: z.string().trim().min(1, 'Station is required'),
  status: z.string().trim().min(1, 'Status is required'),
});

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'inactive', label: 'Inactive' }
];

const AddBastiForm = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [stationOpen, setStationOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [currentMapCenter, setCurrentMapCenter] = useState(null);

  const router = useRouter();
  const { data: stations } = useGetActiveStations();
  const { mutate: createBasti, isPending, isSuccess } = useCreateBasti();
	const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    reset,
    setValue,
    watch,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(locationSchema),
    defaultValues: {
      status: 'active',
      station: ''
    }
  });

  const selectedStation = watch('station');
  const selectedStatus = watch('status');

  const handleMapClick = async (coords) => {
    const { lat, lng } = coords;

    setIsLoadingAddress(true);
    setCurrentMapCenter({ lat, lng });

    setValue('lat', lat, { shouldValidate: true });
    setValue('lng', lng, { shouldValidate: true });

    if (!lat || !lng) {
      setServerError('Coordinates cannot be empty.');
      setIsLoadingAddress(false);
      return;
    }

    setServerError(null);

    try {
      const result = await getAddressFromCoordinates({
        lat: lat.toString(),
        lng: lng.toString(),
      });

      if (result.error) {
        setServerError(result.error);
        resetFormFields();
      } else if (result.streetAddress) {
        setServerError(null);
        // setValue('bastiName', '', { shouldValidate: true });
        setValue('address', result.streetAddress || '', {
          shouldValidate: true,
        });
        setValue('pinCode', result.pinCode || '', { shouldValidate: true });
        setValue('plusCode', result.plusCode || '', { shouldValidate: true });
      }
    } catch (error) {
      console.error('Error fetching address from coordinates:', error);
      setServerError('An unexpected error occurred while fetching address.');
      resetFormFields();
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const resetFormFields = () => {
    setValue('bastiName', '', { shouldValidate: true });
    setValue('address', '', { shouldValidate: true });
    setValue('pinCode', '', { shouldValidate: true });
    setValue('plusCode', '', { shouldValidate: true });
    setValue('station', '', { shouldValidate: true });
    setValue('status', 'active', { shouldValidate: true });
  };

  const handleCancel = () => {
    reset();
    setServerError(null);
    setCurrentMapCenter(null);
    router.push("/basti");
  };

  const onSubmit = async (data) => {
    let submitData = {
      lat: data.lat,
      lng: data.lng,
      name: data.bastiName,
      address: data.address,
      plusCode: data.plusCode,
      pincode: data.pinCode,
      station: data.station,
      status: data.status === "active" ? true : false,
    }
    createBasti(submitData, {
      onSuccess: (data) => {
        toast.custom(() => (
          <Alert variant="mono" icon="success">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message}</AlertTitle>
          </Alert>
        ), {
          position: TOASTER_POSITION
        });
        handleCancel();
        router.push("/basti");
        queryClient.invalidateQueries(["getBasti"])
      },
      onError: (data) => {
        toast.custom(() => (
          <Alert variant="mono" icon="destructive">
            <AlertIcon>
              <RiCheckboxCircleFill />
            </AlertIcon>
            <AlertTitle>{data.message}</AlertTitle>
          </Alert>
        ), {
          position: TOASTER_POSITION
        });
      }
    });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="md:col-span-1 overflow-hidden rounded-b-lg">
        <Card className="mb-4 !p-0 !border-0">
          <CardContent className="!p-0">
            <SearchBarResults
              fetchFunction={fetchLocations}
              placeholder="Search your basti here..."
              minChars={2}
              onSelectResult={(address) => {
                // setValue('bastiName', '', { shouldValidate: true });
                setValue(
                  'address',
                  address.prediction.structured_formatting.secondary_text,
                  { shouldValidate: true },
                );
                setValue('pinCode', address.pincode, { shouldValidate: true });
                setValue('plusCode', address.plusCode, {
                  shouldValidate: true,
                });
                setValue('lat', address.lat, { shouldValidate: true });
                setValue('lng', address.lng, { shouldValidate: true });
                setCurrentMapCenter({ lat: address.lat, lng: address.lng });
                setIsLoadingAddress(false);
                setServerError(null);
              }}
              renderItem={(address) => (
                <div className="flex items-center justify-between w-full text-sm">
                  <span className="font-medium">{address.address}</span>
                </div>
              )}
            />
          </CardContent>
        </Card>

        <DynamicMapComponent
          initialCenter={currentMapCenter}
          initialZoom={11}
          className={'rounded-lg overflow-hidden min-h-[40vh]'}
          onLocationSelect={handleMapClick}
        />
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 md:col-span-1"
      >
        <div className="hidden">
          <Input
            id="lat"
            type="number"
            {...register('lat', { valueAsNumber: true })}
            readOnly
          />
          <Input
            id="lng"
            type="number"
            {...register('lng', { valueAsNumber: true })}
            readOnly
          />
        </div>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label required htmlFor="bastiName">
              Basti Name
            </Label>
            <Input
              id="bastiName"
              type="text"
              {...register('bastiName')}
              placeholder="Please enter your Basti name"
              className="col-span-3"
              disabled={isLoadingAddress}
            />
            {errors.bastiName && (
              <p className="text-red-500 text-sm">{errors.bastiName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label required htmlFor="address">
              Address
            </Label>
            <Input
              id="address"
              type="text"
              {...register('address')}
              placeholder="Please enter your Address"
              className="col-span-3"
              disabled={isLoadingAddress}
            />
            {errors.address && (
              <p className="text-red-500 text-sm">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label required htmlFor="pinCode">
                Pin Code
              </Label>
              <Input
                id="pinCode"
                type="text"
                maxLength={6}
                inputMode="numeric"
                {...register('pinCode', {
                  onChange: (e) => {
                    const filteredValue = e.target.value.replace(/[^0-9]/g, '');
                    setValue('pinCode', filteredValue, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  },
                })}
                placeholder="Please enter your Pin Code"
                className="col-span-3"
                disabled={isLoadingAddress}
              />
              {errors.pinCode && (
                <p className="text-red-500 text-sm">{errors.pinCode.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label required htmlFor="station-select">Station</Label>
              <Popover open={stationOpen} onOpenChange={setStationOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="station-select"
                    variant="outline"
                    role="combobox"
                    aria-expanded={stationOpen}
                    className={cn(
                      'w-full justify-between',
                      !selectedStation && 'text-muted-foreground',
                    )}
                  >
                    {selectedStation
                      ? stations?.data.find(
                        (station) => station?._id === selectedStation,
                      )?.name
                      : 'Select station'}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="min-w-full p-0">
                  <Command>
                    <CommandInput placeholder="Search stations..." />
                    <CommandEmpty className="py-3 text-center text-sm">
                      No station found.
                    </CommandEmpty>
                    <CommandGroup>
                      <CommandList>
                        <ScrollArea>
                          {stations?.data.map((station) => (
                            <CommandItem
                              value={station?.name}
                              key={station?._id}
                              onSelect={() => {
                                setValue('station', station?._id, { shouldValidate: true });
                                setStationOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4 text-primary',
                                  station?._id === selectedStation
                                    ? 'opacity-100'
                                    : 'opacity-0',
                                )}
                              />
                              {station?.name}
                            </CommandItem>
                          ))}
                        </ScrollArea>
                      </CommandList>
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.station && (
                <p className="text-red-500 text-sm">{errors.station.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="plusCode" required>
                Plus Code
              </Label>
              <Input
                id="plusCode"
                type="text"
                {...register('plusCode')}
                className="border p-2 w-full"
                placeholder="Please enter your Plus Code"
                disabled={isLoadingAddress}
                readOnly
              />
              {errors.plusCode && (
                <p className="text-red-500 text-sm">
                  {errors.plusCode.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="status-select" required>Status</Label>
              <Popover open={statusOpen} onOpenChange={setStatusOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="status-select"
                    variant="outline"
                    role="combobox"
                    aria-expanded={statusOpen}
                    className={cn(
                      'w-full justify-between',
                      !selectedStatus && 'text-muted-foreground',
                    )}
                  >
                    {selectedStatus
                      ? statusOptions.find(
                        (status) => status.value === selectedStatus,
                      )?.label
                      : 'Select status'}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="min-w-full p-0">
                  <Command>
                    <CommandGroup>
                      <CommandList>
                        <ScrollArea>
                          {statusOptions.map((status) => (
                            <CommandItem
                              value={status.value}
                              key={status.value}
                              onSelect={() => {
                                setValue('status', status.value, { shouldValidate: true });
                                setStatusOpen(false);
                              }}
                            >
                              <Check
                                className={cn(
                                  'mr-2 h-4 w-4 text-primary',
                                  status.value === selectedStatus ? 'opacity-100' : 'opacity-0'
                                )}
                              />
                              {status.label}
                            </CommandItem>
                          ))}
                        </ScrollArea>
                      </CommandList>
                    </CommandGroup>
                  </Command>
                </PopoverContent>
              </Popover>
              {errors.status && (
                <p className="text-red-500 text-sm">{errors.status.message}</p>
              )}
            </div>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <Button variant="outline" type="button" onClick={handleCancel} className="min-w-[74px]">
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting || isPending || !isValid}
            className="min-w-[74px]"
          >
            {isSubmitting || isPending ? 'Adding...' : 'Add'}
          </Button>
        </div>
      </form>
      {isLoadingAddress && (
        <p className="text-sm text-primary">Fetching address details...</p>
      )}
      {serverError && <p className="text-red-500 text-sm">{serverError}</p>}
    </div>
  );
};

export default AddBastiForm;