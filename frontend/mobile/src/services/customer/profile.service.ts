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
    email?: string;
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

  // POST /customer/profile/upload-image
  uploadProfileImage: async (imageUri: string): Promise<{ url: string }> => {
    const formData = new FormData();
    const fileName = imageUri.split('/').pop() || 'profile.jpg';
    formData.append('image', {
      uri: imageUri,
      name: fileName,
      type: 'image/jpeg',
    } as any);
    const response = await http.post('/customer/profile/upload-image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });
    return response.data;
  },
};
