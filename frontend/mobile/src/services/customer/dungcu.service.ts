import { http } from '../http';

// Interface cho các nút phân loại (Pickleball, Bóng đá...)
export interface CategoryItem {
  maloaithethao: string;
  tenloaithethao: string;
}

// Interface đã cập nhật đúng tên cột từ Database
export interface DungCuItem {
  maloaidc: string;
  tenloaidc: string;
  maloaithethao: string;
  dongiachothue: number;
  soluonghienco: number; // Đã đổi từ soLuongSanSang -> soluonghienco
  hinhanh: string | null;
  madc_daidien?: string | null; // Phục vụ cho lúc tạo phiếu thuê
  loaithethao?: {
    tenloaithethao: string;
  };
  id: string;
}

// Interface định nghĩa cấu trúc dữ liệu mới từ Backend trả về
export interface DungCuResponse {
  categories: CategoryItem[];
  equipments: DungCuItem[];
}

export const dungcuService = {
  // GET /customer/dungcu?macs=...&date=...&gioBd=...&gioKt=...
  getDungCuByCoSo: async (
    macs: string,
    date?: string,
    gioBd?: string,
    gioKt?: string,
  ): Promise<DungCuResponse> => {
    const response = await http.get('/customer/dungcu', {
      params: { macs, date, gioBd, gioKt },
    });
    
    // Vì Backend Express đang trả về dạng: res.json({ success: true, data: { categories, equipments } })
    // Nên dữ liệu thực sự nằm ở response.data.data
    // Nếu file http.ts của bạn đã có interceptor bóc sẵn 'data' ra rồi thì chỉ cần return response.data;
    
    return response.data.data ? response.data.data : response.data;
  },
};