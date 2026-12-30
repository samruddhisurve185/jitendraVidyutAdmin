import { axiosInstance } from "@/lib/utils";

// Send OTP
export const sendOtpApi = async (phoneNumber) => {
  try {
    const response = await axiosInstance.post("/auth/delete-account/send-otp", {
      phone: phoneNumber,
      type: "endUser"
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Resend OTP
export const resendOtpApi = async (phoneNumber) => {
  try {
    const response = await axiosInstance.post("/auth/delete-account/send-otp", {
      phone: phoneNumber,
      type: "endUser"
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Reset Password
export const deleteAccountApi = async ({ phone, otp }) => {

  try {
    const response = await axiosInstance.post("/auth/delete-user-account", {
      phone,
      otp
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};