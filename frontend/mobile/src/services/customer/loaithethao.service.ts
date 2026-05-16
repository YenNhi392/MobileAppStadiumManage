import { http } from '../http';

export interface LoaiTheThaoItem {
  maloaithethao: string;
  tenloaithethao: string;
}

export const loaiTheThaoService = {
  layDanhSachLoaiTheThao: async (): Promise<LoaiTheThaoItem[]> => {
    try {
      const response = await http.get('/customer/loaithethao');
      
      // Tùy thuộc vào cách Backend trả về (có bọc trong data hay không)
      return response.data.data ? response.data.data : response.data;
    } catch (error) {
      console.error('Lỗi khi lấy danh sách loại thể thao:', error);
      throw error;
    }
  },
};