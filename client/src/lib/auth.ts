import { apiRequest } from "./queryClient";

export interface AuthUser {
  id: string;
  phoneNumber: string;
  isVerified: boolean;
}

export interface Creator {
  id: string;
  legalName?: string;
  stageName?: string;
  bio?: string;
  city?: string;
  country?: string;
  languages?: string[];
  niches?: string[];
  kycStatus: string;
  profilePicture?: string;
  socialAccounts?: SocialAccount[];
}

export interface SocialAccount {
  id: string;
  platform: string;
  handle: string;
  isConnected: boolean;
  followers?: number;
}

export const authAPI = {
  sendOtp: async (phoneNumber: string) => {
    const res = await apiRequest("POST", "/api/auth/send-otp", { phoneNumber });
    return res.json();
  },

  verifyOtp: async (phoneNumber: string, code: string) => {
    const res = await apiRequest("POST", "/api/auth/verify-otp", { phoneNumber, code });
    return res.json();
  },

  getProfile: async () => {
    const res = await apiRequest("GET", "/api/creators/me", undefined);
    return res.json();
  },

  createCreatorProfile: async (data: any) => {
    const res = await apiRequest("POST", "/api/creators", data);
    return res.json();
  },

  updateProfile: async (data: any) => {
    const res = await apiRequest("PUT", "/api/creators/me", data);
    return res.json();
  },
};

export const getAuthHeaders = () => {
  const token = localStorage.getItem("auth_token");
  return token ? { Authorization: `Bearer ${token}` } : {};
};

export const setAuthToken = (token: string) => {
  localStorage.setItem("auth_token", token);
};

export const clearAuthToken = () => {
  localStorage.removeItem("auth_token");
};

export const isAuthenticated = () => {
  return !!localStorage.getItem("auth_token");
};
