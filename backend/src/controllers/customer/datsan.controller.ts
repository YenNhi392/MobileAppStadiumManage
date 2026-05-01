import { Request, Response } from "express";
import * as datSanModel from "../../modules/customer/datsan.model";

export const layDanhSachKhungGio = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.masan;
    const ngayDat = req.query.date as string;

    if (!ngayDat) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp ngày muốn đặt (date)" });
    }

    // Chạy song song 2 query
    const [khungGioGoc, khungGioDaDat] = await Promise.all([
      datSanModel.getKhungGioBySan(maSan as string),
      datSanModel.getKhungGioDaDat(maSan as string, ngayDat),
    ]);

    if (khungGioGoc.error) throw khungGioGoc.error;
    if (khungGioDaDat.error) throw khungGioDaDat.error;

    // Lọc ra một mảng chỉ chứa các mốc giờ bắt đầu đã có người thuê để dễ so sánh
    const danhSachGioDaDat = khungGioDaDat.data.map((item: any) => item.giobd);

    // Map lại mảng khung giờ gốc, thêm thuộc tính isBooked
    const danhSachHienThi = khungGioGoc.data.map((kg) => ({
      ...kg,
      // Nếu giờ bắt đầu của khung giờ này nằm trong mảng đã đặt -> isBooked = true
      isBooked: danhSachGioDaDat.includes(kg.giobatdau),
    }));

    res.status(200).json({
      masan: maSan,
      ngaydat: ngayDat,
      khunggio: danhSachHienThi,
    });
  } catch (error: any) {
    res.status(500).json({
      message: "Lỗi khi lấy thông tin khung giờ",
      error: error.message,
    });
  }
};

export const layToanBoSanVaKhungGio = async (req: Request, res: Response) => {
  try {
    const ngayDat = req.query.date as string;

    if (!ngayDat) {
      return res
        .status(400)
        .json({ message: "Vui lòng cung cấp ngày muốn đặt (date)" });
    }

    // Chạy song song
    const [sanRes, daDatRes] = await Promise.all([
      datSanModel.getTatCaSanVaKhungGio(),
      datSanModel.getTatCaKhungGioDaDatTrongNgay(ngayDat),
    ]);

    if (sanRes.error) throw sanRes.error;
    if (daDatRes.error) throw daDatRes.error;

    // sanRes.data chứa mảng các sân
    // daDatRes.data chứa mảng các giờ đã đặt của TẤT CẢ sân

    const danhSachHienThi = sanRes.data.map((san: any) => {
      // Lọc ra những giờ đã đặt CHỈ THUỘC VỀ SÂN NÀY
      const gioDaDatCuaSanNay = daDatRes.data
        .filter((item: any) => item.masan === san.masan)
        .map((item: any) => item.giobd);

      // Dán nhãn isBooked cho từng khung giờ của sân này
      const khungGioDaXuLy = (san.khunggio || [])
        .map((kg: any) => ({
          ...kg,
          isBooked: gioDaDatCuaSanNay.includes(kg.giobatdau),
        }))
        .sort((a: any, b: any) => a.giobatdau.localeCompare(b.giobatdau)); // Sắp xếp giờ từ sáng đến tối cho đẹp

      // Trả về cấu trúc 1 sân bao gồm mảng khung giờ bên trong
      return {
        ...san,
        khunggio: khungGioDaXuLy,
      };
    });

    res.status(200).json(danhSachHienThi);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy dữ liệu toàn bộ sân", error: error.message });
  }
};
