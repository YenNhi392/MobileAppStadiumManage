import supabase from "../../config/supabase.config";

// Lấy tất cả khung giờ của 1 sân
export const getKhungGioBySan = async (maSan: string) => {
  return await supabase
    .from("khunggio")
    .select("*")
    .eq("masan", maSan)
    .order("giobatdau", { ascending: true });
};

// Lấy các khung giờ ĐÃ ĐƯỢC ĐẶT trong 1 ngày cụ thể
export const getKhungGioDaDat = async (maSan: string, ngayDat: string) => {
  // Lệnh !inner giúp chỉ lấy những chi tiết thuê sân khớp với đúng ngày đó.
  return await supabase
    .from("ct_thuesan")
    .select(
      `
      giobd,
      giokt,
      phieuthue!inner (ngaylap)
    `,
    )
    .eq("masan", maSan)
    .gte("phieuthue.ngaylap", `${ngayDat} 00:00:00`)
    .lte("phieuthue.ngaylap", `${ngayDat} 23:59:59`)
    .in("phieuthue.trangthai", [
      "Chưa thanh toán",
      "Đã thanh toán",
      "Đã xác nhận",
    ]);
};

// Lấy tất cả sân và gộp luôn mảng khunggio của từng sân vào
export const getTatCaSanVaKhungGio = async (macs: string) => {
  return await supabase
    .from("san")
    .select("*, khunggio(*), loaithethao(tenloaithethao)") // Lấy thông tin sân, kèm theo tất cả khung giờ của nó
    .eq("macs", macs)
    .order("masan", { ascending: true });
};

// Lấy toàn bộ chi tiết thuê của TẤT CẢ các sân trong 1 ngày
export const getTatCaKhungGioDaDatTrongNgay = async (ngayDat: string) => {
  return await supabase
    .from("ct_thuesan")
    .select(
      `
      masan,
      giobd,
      giokt,
      phieuthue!inner (ngaylap, trangthai)
    `,
    )
    .gte("phieuthue.ngaylap", `${ngayDat} 00:00:00`)
    .lte("phieuthue.ngaylap", `${ngayDat} 23:59:59`)
    .neq("phieuthue.trangthai", "Đã hủy");
};
