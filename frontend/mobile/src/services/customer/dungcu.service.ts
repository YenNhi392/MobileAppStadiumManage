import { http } from '../http';

export interface DungCuItem {
  maloaidc: string;
  tenloaidc: string;
  tenloaithethao: string;
  dongiachothue: number;
  soLuongSanSang: number;
  hinhanh: string | null;
}

export const dungcuService = {
  // GET /customer/dungcu?macs=... — Danh sách dụng cụ khả dụng theo cơ sở
  getDungCuByCoSo: async (macs: string): Promise<DungCuItem[]> => {
    const response = await http.get('/customer/dungcu', { params: { macs } });
    return response.data;
  },
};
