import { Loader } from '@googlemaps/js-api-loader';

export const loader = new Loader({
  apiKey: process.env.NEXT_PUBLIC_Maps_API_KEY,
  version: 'weekly',
  libraries: ['places', 'marker'],
});

export const fetchLocations = async (query) => {
  return new Promise(async (resolve, reject) => {
    try {
      await loader.importLibrary('places');
      console.log('Google Maps API loaded successfully');
      
      const autocompleteService = new google.maps.places.AutocompleteService();
      // A dummy div is needed for the PlacesService constructor
      const placesService = new google.maps.places.PlacesService(document.createElement('div'));
      
      autocompleteService.getPlacePredictions({ input: query, componentRestrictions: { country: 'IN' }, language: 'en' }, async (predictions, status) => {
        if (status !== google.maps.places.PlacesServiceStatus.OK || !predictions) {
          console.error('Google Autocomplete error:', status);
          reject([]);
          return;
        }
        
        const results = await Promise.all(predictions.map(async (prediction) => {
          return new Promise((resolvePlaceDetails) => {
            // Request 'address_component', 'plus_code', and 'geometry' fields
            placesService.getDetails({ placeId: prediction.place_id, fields: ['address_component', 'plus_code', 'geometry', 'name', 'formatted_address', 'place_id', 'types'] }, (place, detailsStatus) => {
              let pincode = '';
              let plusCode = '';
              let lat = null;
              let lng = null;
              let locality = '';

              if (detailsStatus === google.maps.places.PlacesServiceStatus.OK && place) {
                // console.log(place);

                // Extract pincode
                const postcodeComponent = place.address_components.find(component =>
                  component.types.includes('postal_code')
                );
                if (postcodeComponent) {
                  pincode = postcodeComponent.long_name;
                }

                // Extract Plus Code
                if (place.plus_code) {
                  // plusCode = place.plus_code.compound_code || place.plus_code.global_code || '';
                  plusCode = place.plus_code.global_code || '';
                }

                // Extract Latitude and Longitude
                if (place.geometry && place.geometry.location) {
                  lat = place.geometry.location.lat();
                  lng = place.geometry.location.lng();
                }

                // Extract locality
                const localityComponent = place.address_components.find(component =>
                  component.types.includes('sublocality')
                );
                if (localityComponent) {
                  locality = localityComponent.long_name;
                }

              } else {
                console.warn(`Could not fetch details for place_id: ${prediction.place_id}, status: ${detailsStatus}`);
              }

              // console.log(
              //   prediction.place_id,
              //   prediction.description,
              //   prediction.types.join(', '),
              //   pincode,
              //   plusCode,
              //   lat,
              //   lng,
              //   locality,
              //   prediction
              // )

              resolvePlaceDetails({
                id: prediction.place_id,
                address: prediction.description,
                category: prediction.types.join(', '),
                pincode: pincode,
                plusCode: plusCode,
                lat: lat,
                lng: lng,
                locality: locality,
                prediction,
                place
              });
            });
          });
        }));

        resolve(results);
      });
    } catch (error) {
      console.error('Error loading Google Maps API:', error);
      reject([]);
    }
  });
};
