import { Request, Response } from "express";
import { hangKhachHangModel } from "../../modules/superadmin/hangkhachhang.model";

export const layDanhSachHang = async (req: Request, res: Response) => {
  try {
    const { search } = req.query;
    const { data, error } = await hangKhachHangModel.getAllHang(search as string);
    if (error) throw error;
    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({
      message: "Lỗi lấy danh sách hạng khách hàng",
      error: error.message,
    });
  }
};

export const layChiTietHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { data, error } = await hangKhachHangModel.getHangById(id as string);
    if (error) throw error;

    if (!data)
      return res
        .status(404)
        .json({ message: "Không tìm thấy hạng khách hàng hoặc đã bị xóa" });
    res.status(200).json(data);
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi lấy thông tin hạng", error: error.message });
  }
};

export const themHangMoi = async (req: Request, res: Response) => {
  try {
    const { mahtv, tenhtv, tilegiamgia } = req.body;

    if (!tenhtv) {
      return res
        .status(400)
        .json({ message: "Vui lòng nhập Tên hạng" });
    }

    // mahtv tùy chọn: nếu không truyền, model sẽ tự sinh
    const hangMoi: any = { tenhtv, tilegiamgia };
    if (mahtv) hangMoi.mahtv = mahtv;

    const { data, error } = await hangKhachHangModel.createHang(hangMoi);
    if (error) throw error;
    res.status(201).json({ message: "Thêm hạng thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi thêm hạng khách hàng", error: error.message });
  }
};

export const capNhatHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { tenhtv, tilegiamgia } = req.body;

    const thongTinCapNhat = { tenhtv, tilegiamgia };

    const { data, error } = await hangKhachHangModel.updateHang(
      id as string,
      thongTinCapNhat,
    );
    if (error) throw error;
    res.status(200).json({ message: "Cập nhật thành công", data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi cập nhật hạng khách hàng", error: error.message });
  }
};

export const xoaHang = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const { error } = await hangKhachHangModel.deleteHang(id as string);
    if (error) {
        if (error.code === '23503') { 
            return res.status(400).json({ message: "Không thể xóa dữ liệu này vì đang bị ràng buộc" });
        }
        throw error;
    }

    res
      .status(200)
      .json({ message: "Xóa hạng khách hàng thành công" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Lỗi xóa hạng khách hàng", error: error.message });
  }
};
