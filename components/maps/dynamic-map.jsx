'use client';

import { useEffect, useRef, useState } from 'react';
import { loader } from '@/lib/google-map-initializer';

const DynamicMapComponent = ({
  initialCenter,
  initialZoom = 10,
  onLocationSelect,
  onPlaceSelect,
  className,
}) => {
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const searchBoxRef = useRef(null);
  const autocompleteRef = useRef(null);
  const [map, setMap] = useState(null);

  const defaultCenter = { lat: 18.9681, lng: 72.9919 };

  // Helper to extract address components from the place object
  const extractAddressComponents = (place) => {
    const result = {
      addressLine1: '',
      addressLine2: '',
      city: '',
      state: '',
      country: '',
      pincode: '',
      googleAddress: place.formatted_address || '',
      latitude: place.geometry?.location?.lat() || '',
      longitude: place.geometry?.location?.lng() || '',
      placeId: place.place_id || '',
      plusCode: place.plus_code?.global_code || '',
    };

    // Extract address components
    if (place.address_components) {
      let streetNumber = '';
      let route = '';
      
      for (const component of place.address_components) {
        const types = component.types;
        
        if (types.includes('street_number')) {
          streetNumber = component.long_name;
        }
        if (types.includes('route')) {
          route = component.long_name;
        }
        if (types.includes('locality')) {
          result.city = component.long_name;
        }
        if (types.includes('administrative_area_level_1')) {
          result.state = component.long_name;
        }
        if (types.includes('country')) {
          result.country = component.long_name;
        }
        if (types.includes('postal_code')) {
          result.pincode = component.long_name;
        }
      }
      
      // Combine street number and route for address line 1
      result.addressLine1 = [streetNumber, route].filter(Boolean).join(' ');
      
      // If no street address found, use the formatted address or name
      if (!result.addressLine1 && place.name) {
        result.addressLine1 = place.name;
      }
    }

    return result;
  };

  useEffect(() => {
    let mapInstance;
    let autocomplete;

    const initMap = async () => {
      try {
        await loader.load();
        
        const center = initialCenter || defaultCenter;

        mapInstance = new google.maps.Map(mapRef.current, {
          center,
          zoom: initialZoom,
        });

        setMap(mapInstance);

        // Initialize Autocomplete for search input
        if (searchBoxRef.current) {
          autocomplete = new google.maps.places.Autocomplete(searchBoxRef.current);
          
          // Only restrict to these fields to avoid errors
          autocomplete.setFields([
            'place_id',
            'formatted_address',
            'address_components',
            'geometry',
            'plus_code',
            'name'
          ]);

          autocomplete.addListener('place_changed', () => {
            const place = autocomplete.getPlace();
            
            if (!place || !place.geometry || !place.geometry.location) {
              console.error('No place geometry found');
              return;
            }

            const coords = {
              lat: place.geometry.location.lat(),
              lng: place.geometry.location.lng(),
            };

            // Center map and zoom in
            mapInstance.setCenter(coords);
            mapInstance.setZoom(16);

            // Update marker
            if (markerRef.current) {
              markerRef.current.setMap(null);
            }
            
            markerRef.current = new google.maps.Marker({
              position: coords,
              map: mapInstance,
              draggable: true,
            });

            markerRef.current.addListener('dragend', (e) => {
              const dragCoords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
              onLocationSelect(dragCoords);
            });

            // Extract address from place data and pass to parent
            if (onPlaceSelect) {
              const addressData = extractAddressComponents(place);
              onPlaceSelect(addressData, coords);
            }
          });
        }

        // Marker init if initialCenter exists
        if (initialCenter) {
          markerRef.current = new google.maps.Marker({
            position: initialCenter,
            map: mapInstance,
            draggable: true,
          });

          markerRef.current.addListener('dragend', (e) => {
            const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
            onLocationSelect(coords);
          });
        }

        // Map click - use reverse geocoding
        mapInstance.addListener('click', (e) => {
          if (!e.latLng) return;
          const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };

          if (markerRef.current) {
            markerRef.current.setMap(null);
          }

          markerRef.current = new google.maps.Marker({
            position: coords,
            map: mapInstance,
            draggable: true,
          });

          markerRef.current.addListener('dragend', (e) => {
            const dragCoords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
            onLocationSelect(dragCoords);
          });

          // Clear search input when clicking on map
          if (searchBoxRef.current) {
            searchBoxRef.current.value = '';
          }
          
          // Use reverse geocoding for map clicks
          onLocationSelect(coords);
        });
      } catch (error) {
        console.error('Error initializing Google Maps:', error);
      }
    };

    initMap();

    return () => {
      if (mapInstance) {
        google.maps.event.clearInstanceListeners(mapInstance);
      }
      if (markerRef.current) {
        markerRef.current.setMap(null);
        markerRef.current = null;
      }
      if (autocomplete) {
        google.maps.event.clearInstanceListeners(autocomplete);
      }
    };
  }, []); // Empty dependency array for initial load

  // Update map center and marker when initialCenter changes
  useEffect(() => {
    if (map && initialCenter) {
      map.setCenter(initialCenter);

      if (markerRef.current) {
        markerRef.current.setMap(null);
      }

      markerRef.current = new google.maps.Marker({
        position: initialCenter,
        map: map,
        draggable: true,
      });

      markerRef.current.addListener('dragend', (e) => {
        const coords = { lat: e.latLng.lat(), lng: e.latLng.lng() };
        onLocationSelect(coords);
      });
    }
  }, [map, initialCenter]);

  return (
    <div style={{ width: '100%' }}>
      <input
        ref={searchBoxRef}
        type="text"
        placeholder="Search location by name..."
        style={{
          marginBottom: 10,
          width: '100%',
          padding: '8px 12px',
          borderRadius: 4,
          border: '1px solid #ccc',
          background: '#fff',
          display: 'block',
          fontSize: '14px',
        }}
      />
      <div
        ref={mapRef}
        className={className}
        style={{ height: '400px', width: '100%' }}
      />
    </div>
  );
};

export default DynamicMapComponent;