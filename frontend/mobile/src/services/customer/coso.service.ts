import { http } from '../http';

export const coSoService = {
  layDanhSachCoSo: async () => {
    try {
      const response = await http.get('/customer/coso');
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách cơ sở:', error);
      throw error;
    }
  },
};
