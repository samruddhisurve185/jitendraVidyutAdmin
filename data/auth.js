// app/data/auth.js
import { axiosInstance } from "@/lib/utils";

// Send OTP
export const sendOtpApi = async (phoneNumber) => {
  const response = await axiosInstance.post(
    "/auth/forgot-password/send-otp",
    { phone: phoneNumber }
  );

  return response.data;
};

// Resend OTP
export const resendOtpApi = async (phoneNumber) => {
  const response = await axiosInstance.post(
    "/auth/forgot-password/resend-otp",
    { phone: phoneNumber }
  );

  return response.data;
};

// Reset Password
export const resetPasswordApi = async ({ phone, otp, newPassword }) => {
  const response = await axiosInstance.post(
    "/auth/forgot-password/reset",
    { phone, otp, newPassword }
  );

  console.log(" Password reset successful:", response.data);
  return response.data;
};

// Sign In
export const signInUser = async ({ number, password }) => {
  // console.log(" Signing in with number:", number);
  const response = await axiosInstance.post(
    "/auth/login",
    { phone: number, password }
  );

  return response.data;
};

// Sign Out
export const signOutUser = async () => {
  console.log("Signing out user");
  const response = await axiosInstance.get(
    "/auth/logout"
  );

  return response.data;
};

let logoutCallback = null;

export const registerLogoutHandler = (cb) => {
  logoutCallback = cb;
};

export const triggerLogout = () => {
  if (logoutCallback) logoutCallback();
};
