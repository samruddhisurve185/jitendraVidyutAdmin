'use server';

import axios from 'axios';

export async function getAddressFromCoordinates({ lat, lng }) {
  const latitude = parseFloat(lat);
  const longitude = parseFloat(lng);

  const apiKey = process.env.NEXT_PUBLIC_Maps_API_KEY;
  const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;

  try {
    const { data } = await axios.get(url);

    if (data.status !== 'OK') {
      return { error: data.error_message || 'An error occurred with the Geocoding API.' };
    }

    console.log("Full API response:", data);

    const addressComponents = data.results[1].address_components;
    const plusCode = data.plus_code?.global_code;
    const streetAddress = data.results[1].formatted_address;

    const getAddressComponent = (type) => {
      const component = addressComponents.find((c) => c.types.includes(type));
      return component ? component.long_name : '';
    };

    // extra fields
    let city = '';
    let addressLine2 = '';
    let pincode = '';
    let state = '';
    let district = '';

    addressComponents.forEach((com) => {
      if (com.types.includes('sublocality_level_1')) {
        city = com.long_name;
      }
      if (com.types.includes('sublocality_level_2')) {
        addressLine2 = com.long_name;
      }
      if (com.types.includes('postal_code')) {
        pincode = com.long_name;
      }
      if (com.types.includes('administrative_area_level_1')) {
        state = com.long_name;
      }
      if (com.types.includes('administrative_area_level_2')) {
        district = com.long_name;
      }
    });

    return {
      streetAddress,
      locality: getAddressComponent('sublocality'),
      pinCode: getAddressComponent('postal_code'),
      plusCode,
      premise: getAddressComponent('premise'),
      route: getAddressComponent('route'),
      sublocalityLevel1: getAddressComponent('sublocality_level_1'),
      country: getAddressComponent('country'),
      addressLine1: addressComponents?.[0]?.long_name || '',
      city,
      addressLine2,
      pincode,
      state,
      district,
      raw: data
    };

  } catch (error) {
    console.error("Geocoding error:", error.message);
    return { error: 'Failed to fetch address. Please try again.', details: error.message };
  }
}
