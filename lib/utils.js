import { triggerLogout } from '@/data/auth';
import axios from 'axios';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { toast } from "sonner";
import { Alert, AlertIcon, AlertTitle } from "@/components/ui/alert";
import { RiErrorWarningFill } from "@remixicon/react";
import { TOASTER_POSITION } from "@/config/settings.config";
/**
 * Merges Tailwind class names, resolving any conflicts.
 *
 * @param inputs - An array of class names to merge.
 * @returns A string of merged and optimized class names.
 */
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/admin';

export const axiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

export const serverAxiosInstance = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

axiosInstance.interceptors.request.use(config => {
  // console.log('Request config:', config);
  return config;
});


let isLoggingOut = false;

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && !isLoggingOut) {
      if (typeof window !== "undefined") {
        if (window.location.pathname !== "/signin") {
          isLoggingOut = true;
          triggerLogout();
          window.location.replace("/signin");
        }
      }
      return Promise.resolve({ data: null, status: 401 });
    }

    return Promise.reject(error);
  }
);



export const formatPermissions = (input) => {
  const output = { user: {} };

  input.forEach((item) => {
    const [action, , module] = item.split("-");

    if (!output.user[module]) {
      output.user[module] = [];
    }

    // Check to avoid duplicates
    if (!output.user[module].some((perm) => perm.value === action)) {
      output.user[module].push({
        label: action.charAt(0).toUpperCase() + action.slice(1),
        value: action
      });
    }
  });

  return output;
};

