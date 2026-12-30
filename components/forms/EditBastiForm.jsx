'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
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
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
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
import { ScrollArea } from '@/components/ui/scroll-area';
import DynamicMapComponent from '@/components/maps/dynamic-map';
import { getAddressFromCoordinates } from '@/app/actions';
import SearchBarResults from '../common/search-bar-results';
import { TOASTER_POSITION } from '@/config/settings.config';
import { useGetActiveStations } from '@/data/station-api';
import { useUpdateBasti } from '@/data/basti-api';
import { useQueryClient } from '@tanstack/react-query';

const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  address: z.string().trim().min(1, 'Street address is required'),
  pincode: z.string().trim().refine((val) => /^\d{6}$/.test(val), { message: 'Pin code must be exactly 6 digits' }),
  plusCode: z.string().trim().min(1, 'Plus code is required'),
  bastiName: z.string().trim().min(1, 'Basti name is required'),
  station: z.string().trim().min(1, 'Station is required').refine(value => value !== '', {
    message: 'Please select a station'
  }),
  status: z.boolean({
    required_error: 'Status is required',
    invalid_type_error: 'Status must be a boolean'
  }),
});

const EditBastiForm = ({ bastiId, initialData }) => {
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isLoadingBastiData, setIsLoadingBastiData] = useState(true);
  const [stationOpen, setStationOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState(false);
  const [serverError, setServerError] = useState(null);
  const [currentMapCenter, setCurrentMapCenter] = useState(null);

  const router = useRouter();
  const queryClient = useQueryClient();
  const { data: stations } = useGetActiveStations();
  const { mutate: updateBasti, isError, isPending } = useUpdateBasti();

  const {
    register,
    handleSubmit,
    reset,
    watch,
    setValue,
    formState: { errors, isSubmitting, isValid },
  } = useForm({
    mode: 'onChange',
    resolver: zodResolver(locationSchema),
    defaultValues: {
      lat: initialData?.lat || 0,
      lng: initialData?.lng || 0,
      address: initialData?.address || '',
      pincode: initialData?.pincode || '',
      plusCode: initialData?.plusCode || '',
      bastiName: initialData?.name || '',
      station: initialData?.station || '',
      status: initialData?.status || 'active',
    }
  });

  const selectedStation = watch('station');
  const selectedStatus = watch('status');

  useEffect(() => {
    if (initialData) {
      // Set form values with the correct field names
      setValue('lat', initialData.lat);
      setValue('lng', initialData.lng);
      setValue('address', initialData.address);
      setValue('pincode', initialData.pincode);
      setValue('plusCode', initialData.plusCode);
      setValue('bastiName', initialData.name); // Map name to bastiName
      setValue('station', initialData.station);
      setValue('status', initialData.status);

      setCurrentMapCenter({
        lat: Number(initialData.lat),
        lng: Number(initialData.lng)
      });

      setIsLoadingBastiData(false);
    }
  }, [initialData, setValue]);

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
        setValue('bastiName', '', { shouldValidate: true });
        setValue('address', '', { shouldValidate: true });
        setValue('pincode', '', { shouldValidate: true });
        setValue('plusCode', '', { shouldValidate: true });
      } else if (result.streetAddress) {
        setServerError(null);
        setValue('address', result.streetAddress || '', {
          shouldValidate: true,
        });
        setValue('pincode', result.pinCode || '', { shouldValidate: true });
        setValue('plusCode', result.plusCode || '', { shouldValidate: true });
      }
    } catch (error) {
      console.error('Error fetching address from coordinates:', error);
      setServerError('An unexpected error occurred while fetching address.');
      setValue('bastiName', '', { shouldValidate: true });
      setValue('address', '', { shouldValidate: true });
      setValue('pincode', '', { shouldValidate: true });
      setValue('plusCode', '', { shouldValidate: true });
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const handleCancel = () => {
    if (initialData) {
      setValue('lat', initialData.lat);
      setValue('lng', initialData.lng);
      setValue('address', initialData.address, { shouldValidate: true });
      setValue('pincode', initialData.pincode, { shouldValidate: true });
      setValue('plusCode', initialData.plusCode);
      setValue('bastiName', initialData.name, { shouldValidate: true });
      setValue('station', initialData.station);
      setValue('status', initialData.status);

      setCurrentMapCenter({
        lat: Number(initialData.lat),
        lng: Number(initialData.lng)
      });
    }
    setServerError(null);
    router.push("/basti");
  };

  const handleClear = () => {
    // if (initialData) {
    //   setValue('lat', initialData.lat);
    //   setValue('lng', initialData.lng);
    //   setValue('address', initialData.address, { shouldValidate: true });
    //   setValue('pincode', initialData.pincode, { shouldValidate: true });
    //   setValue('plusCode', initialData.plusCode);
    //   setValue('bastiName', initialData.name, { shouldValidate: true });
    //   setValue('station', initialData.station);
    //   setValue('status', initialData.status);

    //   setCurrentMapCenter({
    //     lat: Number(initialData.lat),
    //     lng: Number(initialData.lng)
    //   });
    // }
    reset();
    setServerError(null);
  };

  const onSubmit = async (data) => {
    setIsLoading(true);
    try {
      updateBasti({ ...data, id: bastiId, name:data.bastiName }, {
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
          handleClear();
          router.push("/basti");
          queryClient.invalidateQueries(["getBasti"])
        },
        onError: (error) => {
          console.log(error)
          const errorMessage = error.response?.data?.message || error.message || "An unknown error occurred.";
          toast.custom(() => (
            <Alert variant="mono" icon="destructive">
              <AlertIcon>
                <RiCheckboxCircleFill />
              </AlertIcon>
              <AlertTitle>{errorMessage}</AlertTitle>
            </Alert>
          ), {
            position: TOASTER_POSITION
          });
        }
      });
    } catch (error) {
      console.error('Error updating basti:', error);
      setServerError('An unexpected error occurred while updating the basti');
    } finally {
      setIsLoading(false);
    }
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
                handleMapClick({ lat: address.lat, lng: address.lng });
              }}
              renderItem={(address) => (
                <div
                  onClick={() =>
                    handleMapClick({ lat: address.lat, lng: address.lng })
                  }
                  className="flex items-center justify-between w-full text-sm"
                >
                  <span className="font-medium">{address.address}</span>
                </div>
              )}
            />
          </CardContent>
        </Card>

        {isLoadingBastiData ? (
          <div className="w-full h-[300px] rounded-lg bg-accent animate-pulse">
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-gray-400">Loading map...</div>
            </div>
          </div>
        ) : (
          <DynamicMapComponent
            initialCenter={currentMapCenter}
            initialZoom={15}
            className={'rounded-lg overflow-hidden min-h-[40vh]'}
            onLocationSelect={handleMapClick}
          />
        )}
      </div>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-4 md:col-span-1"
      >
        {/* Form fields remain the same */}
        <div className="hidden">
          <Label htmlFor="lat">Latitude</Label>
          <Input
            id="lat"
            type="number"
            {...register('lat', { valueAsNumber: true })}
            readOnly
            className="border p-2 w-full"
          />
          {errors.lat && (
            <p className="text-red-500 text-sm">{errors.lat.message}</p>
          )}
        </div>

        <div className="hidden">
          <Label htmlFor="lng">Longitude</Label>
          <Input
            id="lng"
            type="number"
            {...register('lng', { valueAsNumber: true })}
            readOnly
            className="border p-2 w-full"
          />
          {errors.lng && (
            <p className="text-red-500 text-sm">{errors.lng.message}</p>
          )}
        </div>

        <div className="grid gap-4 py-4">
          <div className="flex flex-col gap-2">
            <Label
              required
              htmlFor="bastiName"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Basti Name
            </Label>
            <Input
              id="bastiName"
              type="text"
              {...register('bastiName')}
              placeholder="Please enter your Basti name"
              className="col-span-3"
              disabled={isLoadingAddress || isLoadingBastiData}
            />
            {errors.bastiName && (
              <p className="text-red-500 text-sm">{errors.bastiName.message}</p>
            )}
          </div>

          <div className="flex flex-col gap-2">
            <Label
              required
              htmlFor="address"
              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
            >
              Address
            </Label>
            <Input
              id="address"
              type="text"
              {...register('address')}
              placeholder="Please enter your Address"
              className="col-span-3"
              disabled={isLoadingAddress || isLoadingBastiData}
            />
            {errors.address && (
              <p className="text-red-500 text-sm">{errors.address.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-2">
              <Label
                required
                htmlFor="pincode"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
              >
                Pin Code
              </Label>
              <Input
                id="pincode"
                type="text"
                maxLength={6}
                inputMode="numeric"
                {...register('pincode', {
                  onChange: (e) => {
                    const filteredValue = e.target.value.replace(/[^0-9]/g, '');
                    setValue('pincode', filteredValue, {
                      shouldValidate: true,
                      shouldDirty: true,
                    });
                  },
                })}
                placeholder="Please enter your Pin Code"
                className="col-span-3"
                disabled={isLoadingAddress || isLoadingBastiData}
              />
              {errors.pincode && (
                <p className="text-red-500 text-sm">{errors.pincode.message}</p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="station-select" required>Station</Label>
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
                    disabled={isLoadingAddress || isLoadingBastiData}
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
              {errors.status && (
                <p className="text-red-500 text-sm">{errors.status.message}</p>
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
                disabled={isLoadingAddress || isLoadingBastiData}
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
                      selectedStatus === null && 'text-muted-foreground',
                    )}
                  >
                    {selectedStatus !== undefined
                      ? selectedStatus === true ? 'Active' : 'Inactive'
                      : 'Select status'}
                    <ChevronDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="min-w-full p-0">
                  <Command>
                    <CommandGroup>
                      <CommandList>
                        <ScrollArea>
                          <CommandItem
                            value="active"
                            onSelect={() => {
                              setValue('status', true, { shouldValidate: true });
                              setStatusOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4 text-primary',
                                selectedStatus === true ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                            Active
                          </CommandItem>
                          <CommandItem
                            value="inactive"
                            onSelect={() => {
                              setValue('status', false, { shouldValidate: true });
                              setStatusOpen(false);
                            }}
                          >
                            <Check
                              className={cn(
                                'mr-2 h-4 w-4 text-primary',
                                selectedStatus === false ? 'opacity-100' : 'opacity-0'
                              )}
                            />
                            Inactive
                          </CommandItem>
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
          <Button
            variant="outline"
            type="button"
            onClick={handleCancel}
            disabled={isLoadingBastiData}
            className="min-w-[74px]"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            className="min-w-[74px]"
            disabled={isSubmitting || isLoading || !isValid || isLoadingAddress || isLoadingBastiData || isPending}
          >
            {isSubmitting || isLoading ? 'Updating...' : 'Update'}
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

export default EditBastiForm;
