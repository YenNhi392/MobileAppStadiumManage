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

  searchCoSo: async (params: {
    q?: string;
    tinh?: string;
    loaithethao?: string;
  }): Promise<CoSoItem[]> => {
    try {
      const response = await http.get('/customer/coso/search', { params });
      return response.data;
    } catch (error) {
      console.error('Lỗi khi tìm kiếm cơ sở:', error);
      throw error;
    }
  },
};
