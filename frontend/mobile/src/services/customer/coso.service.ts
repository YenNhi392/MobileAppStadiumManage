import { http } from '../http';

export interface CoSoItem {
  macs: string;
  tencs: string;
  diachi: string;
  hinhanh: string | null;
  tinh: string | null;
  GioMC: string | null;
  GioDC: string | null;
  giaThapNhat: number | null;
  loaithethao?: string[] | string | null;
  // Thêm dòng này để hứng dữ liệu từ SQL RPC
  san_trong?: any[]; 
}

export const coSoService = {
  layDanhSachCoSo: async (): Promise<CoSoItem[]> => {
    try {
      const response = await http.get('/customer/coso');
      return response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách cơ sở:', error);
      throw error;
    }
  },

  // Phương thức mới: Tìm sân trống qua API
  searchSanTrong: async (params: {
    date: string;
    timeFrom: string;
    timeTo: string;
    sports?: string[];
    city?: string;
    district?: string;
  }): Promise<CoSoItem[]> => {
    try {
      const response = await http.post('/superadmin/coso/search-availability', params);
      return response.data.data; // API trả về danh sách cơ sở đã được lọc ở DB
    } catch (error) {
      console.error('Lỗi khi tìm kiếm sân trống:', error);
      throw error;
    }
  },
};