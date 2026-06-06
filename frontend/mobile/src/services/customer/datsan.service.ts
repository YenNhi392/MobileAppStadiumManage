import { http } from '../http';
import { SanHienThi } from '../../types/customer';

export const datSanService = {
  // Hàm gọi API lấy danh sách sân theo ngày
  layDanhSachSanTheoNgay: async (date: string): Promise<SanHienThi[]> => {
    try {
      const response = await http.get(
        `/customer/datsan/tat-ca-san?date=${date}`,
      );
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách sân:', error);
      throw error;
    }
  },
};

