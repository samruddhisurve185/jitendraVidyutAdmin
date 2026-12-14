import { Client } from '@googlemaps/google-maps-services-js';

const googleMapsClient = new Client({});

export async function reverseGeocode(lat, lng) {
  try {
    const response = await googleMapsClient.reverseGeocode({
      params: {
        latlng: { latitude: lat, longitude: lng },
        key: process.env.NEXT_PUBLIC_Maps_API_KEY,
      },
    });

    if (response.data.results[0]) {
      const addressComponents = response.data.results[0].address_components;
      const streetAddress = addressComponents.find((c) => c.types.includes('street_number'))?.long_name +
        ' ' +
        addressComponents.find((c) => c.types.includes('route'))?.long_name;
      const locality = addressComponents.find((c) => c.types.includes('locality'))?.long_name || '';
      const postalCode = addressComponents.find((c) => c.types.includes('postal_code'))?.long_name || '';
      const plusCode = response.data.plus_code?.global_code || '';
      const pincode = addressComponents.find((c) => c.types.includes('postal_code'))?.long_name || '';
      return { streetAddress, locality, postalCode, plusCode, pincode };
    }
    return null;
  } catch (error) {
    console.error('Reverse geocoding error:', error);
    throw new Error('Failed to perform reverse geocoding.');
  }
}