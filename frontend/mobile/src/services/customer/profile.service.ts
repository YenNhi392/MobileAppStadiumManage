import { http } from '../http';

export interface UserProfile {
  userid: string;
  hovaten: string;
  username: string;
  sdt: string;
  email: string;
  role: string;
  hinhanh?: string | null;
  macs?: string | null;
  is_delete?: number;
}

export const profileService = {
  // GET /customer/profile
  getProfile: async (): Promise<UserProfile> => {
    const response = await http.get('/customer/profile');
    return response.data;
  },

  // PUT /customer/profile
  updateProfile: async (payload: {
    fullName?: string;
    username?: string;
    phone?: string;
  }): Promise<UserProfile> => {
    const response = await http.put('/customer/profile', payload);
    return response.data;
  },

  // PUT /customer/profile/change-password
  changePassword: async (oldPassword: string, newPassword: string): Promise<{ success: boolean }> => {
    const response = await http.put('/customer/profile/change-password', {
      oldPassword,
      newPassword,
    });
    return response.data;
  },
};
