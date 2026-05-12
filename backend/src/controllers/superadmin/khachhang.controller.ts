import { Request, Response } from "express";
import { khachHangModel } from "../../modules/superadmin/khachhang.model";

export const layDanhSachKhachHang = async (req: Request, res: Response) => {
  try {
    const { data, error } = await khachHangModel.getAllKhachHang();
    if (error) throw error;
    res.status(200).json(data);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy danh sách khách hàng", error: error.message });
  }
};

export const layChiTietKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data, error } = await khachHangModel.getKhachHangById(id as string);
    if (error) throw error;

    if (!data)
      return res
        .status(404)
        .json({ message: "Không tìm thấy khách hàng hoặc đã bị xóa" });
    res.status(200).json(data);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy thông tin khách hàng", error: error.message });
  }
};

export const themKhachHang = async (req: Request, res: Response) => {
  try {
    const { makh, hovaten, cccd, sdt, diachi, mahtv } = req.body;

    // Bắt buộc phải có mã và họ tên
    if (!makh || !hovaten) {
      return res
        .status(400)
        .json({ message: "Vui lòng khởi tạo Mã KH và nhập Họ Tên" });
    }

    const khachHangMoi = { makh, hovaten, cccd, sdt, diachi, mahtv };

    const { data, error } = await khachHangModel.createKhachHang(khachHangMoi);
    if (error) throw error;
    res.status(201).json({ message: "Thêm khách hàng thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi thêm khách hàng", error: error.message });
  }
};

export const capNhatKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    // Chỉ lấy ra những thông tin cần update
    const { hovaten, cccd, sdt, diachi, mahtv } = req.body;

    const thongTinCapNhat = { hovaten, cccd, sdt, diachi, mahtv };

    const { data, error } = await khachHangModel.updateKhachHang(
      id as string,
      thongTinCapNhat,
    );
    if (error) throw error;
    res.status(200).json({ message: "Cập nhật thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi cập nhật khách hàng", error: error.message });
  }
};

export const xoaKhachHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await khachHangModel.deleteKhachHang(id as string);
    if (error) {
        if (error.code === '23503') { 
            return res.status(400).json({ message: "Không thể xóa dữ liệu này vì đang bị ràng buộc" });
        }
        throw error;
    }
    res.status(200).json({ message: "Xóa khách hàng thành công" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi xóa khách hàng", error: error.message });
  }
};
