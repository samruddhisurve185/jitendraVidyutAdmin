'use server';

import { reverseGeocode } from '@/lib/google-maps';
import axios from "axios";
import { serverAxiosInstance } from "@/lib/utils"
import { cookies } from "next/headers";
import { z } from 'zod';

const locationSchema = z.object({
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
});

export async function getLocationData(lat, lng) {
  const validation = locationSchema.safeParse({ lat, lng });

  if (!validation.success) {
    throw new Error('Invalid coordinates provided.');
  }

  try {
    const locationData = await reverseGeocode(lat, lng);
    if (locationData) {
      return locationData;
    }
    throw new Error('No location data found.');
  } catch (error) {
    throw new Error('Failed to get location data.');
  }
}


export async function getBastiDetailsServer(bastiId) {
  try {
    // 1. Get all cookies from the incoming request to the Next.js server
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.getAll().map(cookie => `${cookie.name}=${cookie.value}`).join('; ');
    const token = cookieStore.getAll().find(cookie => cookie.name === "token").value;

    // console.log(`Fetching Basti details for ID: ${bastiId} with cookies: ${cookieHeader}, ${cookieStore}`);
    // console.log({ token })

    // 2. Make the Axios GET request
    const response = await serverAxiosInstance.get(`/basti/update/${bastiId}`, {
      headers: {
        'Content-Type': 'application/json',
        // 3. Forward the cookies to your backend API
        // 'Cookie': cookieHeader,
        'Cookie': `token=${token}`,
      },
      // Axios does not have `next: { revalidate: ... }` or `cache` options.
      // Caching on the server with Axios is typically handled by HTTP caching headers
      // or a separate caching layer (e.g., Redis, or a custom in-memory cache).
    });

    return response.data; // Axios wraps the response in a `data` property
  } catch (error) {
    // Axios errors have a specific structure, often with `error.response`
    if (axios.isAxiosError(error) && error.response) {
      if (error.response.status === 401) {
        console.error(`Authentication error fetching Basti ${bastiId}. User might not be logged in.`, error.response.data);
      } else {
        console.error(`Failed to fetch Basti ${bastiId}:`, error.response.status, error.response.data);
      }
    } else {
      console.error(`An unexpected error occurred in getBastiDetailsServer for ${bastiId}:`, error);
    }
    return null; // Return null on any error
  }
}


export async function getSEODetailsServer(seoId) {
  try {
    const cookieStore = await cookies();
    const cookieHeader = cookieStore.getAll().map(cookie => `${cookie.name}=${cookie.value}`).join('; ');

    const response = await serverAxiosInstance.get(`/seo/update/${seoId}`, {
      headers: {
        'Content-Type': 'application/json',
        'Cookie': cookieHeader,
      },
    });

    return response.data;
  } catch (error) {
    if (axios.isAxiosError(error) && error.response) {
      if (error.response.status === 401) {
        console.error(`Authentication error fetching Basti ${seoId}. User might not be logged in.`, error.response.data);
      } else {
        console.error(`Failed to fetch Basti ${seoId}:`, error.response.status, error.response.data);
      }
    } else {
      console.error(`An unexpected error occurred in getBastiDetailsServer for ${seoId}:`, error);
    }
    return null;
  }
}