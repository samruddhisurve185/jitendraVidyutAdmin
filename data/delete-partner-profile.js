import { axiosInstance } from "@/lib/utils";

// Get Studios that will deactivate
export const getStudiosToDeactivateApi = async (phoneNumber) => {
  try {
    const response = await axiosInstance.post(
      "/auth/delete-partner-account/studios-to-deactivate",
      {
        phone: phoneNumber,
      }
    );

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Send OTP
export const sendOtpApi = async (phoneNumber) => {
  try {
    const response = await axiosInstance.post("/auth/delete-account/send-otp", {
      phone: phoneNumber,
      type: "owner"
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
      type: "owner"
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};

// Reset Password
export const deleteAccountApi = async ({ phone, otp }) => {

  try {
    const response = await axiosInstance.post("/auth/delete-partner-account", {
      phone,
      otp
    });

    return response.data;
  } catch (error) {
    throw error.response?.data || error.message;
  }
};