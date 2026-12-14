'use client';

import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { fetchLocations } from '@/lib/google-map-initializer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import SearchBarResults from '@/components/common/search-bar-results';
import DynamicMapComponent from '@/components/maps/dynamic-map';
import { getAddressFromCoordinates } from '@/app/actions';


const schema = z.object({
  name: z.string().min(1, 'Name is required'),
  phoneNumber: z.string()
    .min(10, 'Phone number must be at least 10 digits')
    .regex(/^\+?[\d\s\-\(\)]+$/, 'Please enter a valid phone number'),
  email: z.string().email('Invalid email address'),
  leadSource: z.string().min(1, 'Lead source is required'),
  address: z.object({
    address1: z.string().min(1, 'Address line 1 is required'),
    address2: z.string().optional(),
    country: z.string().min(1, 'Country is required'),
    state: z.string().min(1, 'State is required'),
    district: z.string().optional(),
    city: z.string().min(1, 'City is required'),
    landmark: z.string().optional(),
    pincode: z.string().min(1, 'Pincode is required'),
    latitude: z.string().min(1, 'Location coordinates are required'),
    longitude: z.string().min(1, 'Location coordinates are required'),
    placeId: z.string().min(1, 'Place ID is required'),
    pluseCode: z.string().optional(),
    googleAddress: z.string().min(1, 'Please select an address from search results'),
    formatted_address: z.string().min(1, 'Formatted address is required'),
    lat: z.number(),
    lng: z.number(),
  }),
});

const ServiceStaticForm = () => {
  const [isLoadingAddress, setIsLoadingAddress] = useState(false);
  const [isAddressSelected, setIsAddressSelected] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      name: '',
      phoneNumber: '',
      email: '',
      leadSource: '',
      address: {
        address1: '',
        address2: '',
        country: '',
        state: '',
        district: '',
        city: '',
        landmark: '',
        pincode: '',
        latitude: '',
        longitude: '',
        placeId: '',
        pluseCode: '',
        googleAddress: '',
        formatted_address: '',
        lat: 0,
        lng: 0,
      },
    },
  });

  const onSubmit = (data) => {
    console.log(data);
  };

  const fetchAddressSuggestions = async (name) => {
    try {
      const locations = await fetchLocations(name);
      console.log(locations);
      return locations;
    } catch (error) {
      console.error('Error fetching address suggestions:', error);
      return [];
    }
  };

  const extractAddressComponents = (addressComponents) => {
    const components = {};
    
    addressComponents.forEach((component) => {
      const types = component.types;
      
      if (types.includes('country')) {
        components.country = component.long_name;
      }
      if (types.includes('administrative_area_level_1')) {
        components.state = component.long_name;
      }
      if (types.includes('administrative_area_level_3')) {
        components.district = component.long_name;
      }
      if (types.includes('locality')) {
        components.city = component.long_name;
      }
      if (types.includes('sublocality_level_1')) {
        components.locality = component.long_name;
      }
      if (types.includes('postal_code')) {
        components.pincode = component.long_name;
      }
      if (types.includes('premise')) {
        components.landmark = component.long_name;
      }
    });
    
    return components;
  };

  const handleAddressSelection = (selectedLocation) => {
    setIsLoadingAddress(true);
    
    try {
      const addressComponents = extractAddressComponents(selectedLocation.place.address_components);
      
      // Set all address fields
      setValue('address.googleAddress', selectedLocation.address);
      setValue('address.formatted_address', selectedLocation.place.formatted_address);
      setValue('address.placeId', selectedLocation.id);
      setValue('address.latitude', selectedLocation.lat.toString());
      setValue('address.longitude', selectedLocation.lng.toString());
      setValue('address.lat', selectedLocation.lat);
      setValue('address.lng', selectedLocation.lng);
      setValue('address.pluseCode', selectedLocation.plusCode || '');
      setValue('address.pincode', selectedLocation.pincode || '');
      
      // Set extracted components
      setValue('address.country', addressComponents.country || '');
      setValue('address.state', addressComponents.state || '');
      setValue('address.district', addressComponents.district || '');
      setValue('address.city', addressComponents.city || addressComponents.locality || '');
      setValue('address.landmark', addressComponents.landmark || '');
      
      // Set address1 from formatted address or first part
      const addressParts = selectedLocation.place.formatted_address.split(',');
      setValue('address.address1', addressParts[0] || '');
      
      setIsAddressSelected(true);
    } catch (error) {
      console.error('Error processing selected address:', error);
    } finally {
      setIsLoadingAddress(false);
    }
  };

  const renderAddressItem = (item) => (
    <div className="p-3 hover:bg-gray-50 cursor-pointer border-b last:border-b-0">
      <div className="font-medium text-sm">{item.prediction?.structured_formatting?.main_text || item.address}</div>
      <div className="text-xs text-gray-600">{item.prediction?.structured_formatting?.secondary_text || ''}</div>
    </div>
  );

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
    >
      <div className="flex flex-col gap-2">
        <Label required htmlFor="name">
          Name
        </Label>
        <Input
          id="name"
          type="text"
          {...register('name')}
          placeholder="Please enter your name"
          className="col-span-3"
        />
        {errors.name && (
          <p className="text-red-500 text-sm">{errors.name.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label required htmlFor="phoneNumber">
          Phone Number
        </Label>
        <Input
          id="phoneNumber"
          type="text"
          {...register('phoneNumber')}
          placeholder="Please enter your phone number"
          className="col-span-3"
        />
        {errors.phoneNumber && (
          <p className="text-red-500 text-sm">{errors.phoneNumber.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label required htmlFor="email">
          Email
        </Label>
        <Input
          id="email"
          type="email"
          {...register('email')}
          placeholder="Please enter your email"
          className="col-span-3"
        />
        {errors.email && (
          <p className="text-red-500 text-sm">{errors.email.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label required htmlFor="leadSource">
          Lead Source
        </Label>
        <Select onValueChange={(value) => setValue('leadSource', value)}>
          <SelectTrigger id="leadSource" className="col-span-3">
            <SelectValue placeholder="Select Lead Source" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="website">Website</SelectItem>
            <SelectItem value="referral">Referral</SelectItem>
            <SelectItem value="social-media">Social Media</SelectItem>
          </SelectContent>
        </Select>
        {errors.leadSource && (
          <p className="text-red-500 text-sm">{errors.leadSource.message}</p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label required htmlFor="address">
          Address
        </Label>
        <SearchBarResults
          fetchFunction={fetchAddressSuggestions}
          placeholder="Search for address..."
          minChars={2}
          onSelectResult={handleAddressSelection}
          renderItem={renderAddressItem}
        />
        {errors.address?.googleAddress && (
          <p className="text-red-500 text-sm">{errors.address.googleAddress.message}</p>
        )}
      </div>

      <div>
        <Label htmlFor="googleAddress">Google Address</Label>
        <Input
          id="googleAddress"
          type="text"
          {...register('address.googleAddress')}
          value={watch('address')?.googleAddress || ''}
          placeholder="Google formatted address"
          readOnly
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.googleAddress && (
          <p className="text-red-500 text-sm">{errors.address.googleAddress.message}</p>
        )}
      </div>

      {/* Address Lines */}
      <div>
        <Label htmlFor="address1">Address Line 1</Label>
        <Input
          id="address1"
          type="text"
          {...register('address.address1')}
          value={watch('address')?.address1 || ''}
          placeholder="Street address"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.address1 && (
          <p className="text-red-500 text-sm">{errors.address.address1.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="address2">Address Line 2</Label>
        <Input
          id="address2"
          type="text"
          {...register('address.address2')}
          value={watch('address')?.address2 || ''}
          placeholder="Apartment, suite, etc."
          disabled={!isAddressSelected}
          className={!isAddressSelected ? "bg-gray-50" : ""}
        />
      </div>

      {/* Location Details */}
      <div>
        <Label htmlFor="city">City</Label>
        <Input
          id="city"
          type="text"
          {...register('address.city')}
          value={watch('address')?.city || ''}
          placeholder="City"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.city && (
          <p className="text-red-500 text-sm">{errors.address.city.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="district">District</Label>
        <Input
          id="district"
          type="text"
          {...register('address.district')}
          value={watch('address')?.district || ''}
          placeholder="District"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
      </div>
      <div>
        <Label htmlFor="state">State</Label>
        <Input
          id="state"
          type="text"
          {...register('address.state')}
          value={watch('address')?.state || ''}
          placeholder="State"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.state && (
          <p className="text-red-500 text-sm">{errors.address.state.message}</p>
        )}
      </div>

      {/* Country and Pincode */}
      <div>
        <Label htmlFor="country">Country</Label>
        <Input
          id="country"
          type="text"
          {...register('address.country')}
          value={watch('address')?.country || ''}
          placeholder="Country"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.country && (
          <p className="text-red-500 text-sm">{errors.address.country.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="pincode">Pincode</Label>
        <Input
          id="pincode"
          type="text"
          {...register('address.pincode')}
          value={watch('address')?.pincode || ''}
          placeholder="PIN Code"
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.pincode && (
          <p className="text-red-500 text-sm">{errors.address.pincode.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="landmark">Landmark</Label>
        <Input
          id="landmark"
          type="text"
          {...register('address.landmark')}
          value={watch('address')?.landmark || ''}
          placeholder="Nearby landmark"
          disabled={!isAddressSelected}
          className={!isAddressSelected ? "bg-gray-50" : ""}
        />
      </div>

      {/* Coordinates and Codes */}
      <div>
        <Label htmlFor="latitude">Latitude</Label>
        <Input
          id="latitude"
          type="text"
          {...register('address.latitude')}
          value={watch('address')?.latitude || ''}
          placeholder="Latitude"
          readOnly
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.latitude && (
          <p className="text-red-500 text-sm">{errors.address.latitude.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="longitude">Longitude</Label>
        <Input
          id="longitude"
          type="text"
          {...register('address.longitude')}
          value={watch('address')?.longitude || ''}
          placeholder="Longitude"
          readOnly
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.longitude && (
          <p className="text-red-500 text-sm">{errors.address.longitude.message}</p>
        )}
      </div>

      {/* Place ID and Plus Code */}
      <div>
        <Label htmlFor="placeId">Place ID</Label>
        <Input
          id="placeId"
          type="text"
          {...register('address.placeId')}
          value={watch('address')?.placeId || ''}
          placeholder="Google Place ID"
          readOnly
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
        {errors.address?.placeId && (
          <p className="text-red-500 text-sm">{errors.address.placeId.message}</p>
        )}
      </div>
      <div>
        <Label htmlFor="pluseCode">Plus Code</Label>
        <Input
          id="pluseCode"
          type="text"
          {...register('address.pluseCode')}
          value={watch('address')?.pluseCode || ''}
          placeholder="Google Plus Code"
          readOnly
          disabled={!isAddressSelected}
          className="bg-gray-50"
        />
      </div>

      {isLoadingAddress && (
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-gray-900"></div>
          Loading address details...
        </div>
      )}

      <Button type="submit" className="w-full">
        Submit
      </Button>
    </form>
  );
};

export default ServiceStaticForm;