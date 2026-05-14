import { Request, Response } from "express";
import * as sanModel from "../../modules/san.model";

// API GET (Lấy thống kê thông tin về các sân)
export const getThongKe = async (req: Request, res: Response) => {
  try {
    const macs = req.query.macs as string;
    const { data, error } = await sanModel.getThongKeSan(macs);
    if (error) throw error;

    // Đếm số lượng từ data trả về
    const thongke = {
      tongSo: data.length,
      hoatDong: data.filter((s) => s.trangthai === "Hoạt động").length,
      baoTri: data.filter((s) => s.trangthai === "Bảo trì").length,
    };

    res.status(200).json({ message: "Lay thong ke thanh cong", data: thongke });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi lay thong ke", error: error.message });
  }
};

// API GET (Lấy danh sách sân)
export const getDanhSach = async (req: Request, res: Response) => {
  try {
    const { data, error } = await sanModel.findAll(req.query);
    if (error) throw error;

    res.status(200).json({ message: "Lay data thanh cong", data: data });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi lay data", error: error.message });
  }
};

// API GET (Lấy chi tiết 1 sân)
export const getChiTiet = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;
    const { data, error } = await sanModel.findById(maSan);
    if (error) throw error;

    res.status(200).json({ message: "Lay chi tiet thanh cong", data: data });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi lay chi tiet", error: error.message });
  }
};

// API POST
export const themSan = async (req: Request, res: Response) => {
  try {
    const dataMoi = req.body; // Lay data tu React/App gui len
    const { error } = await sanModel.create(dataMoi);
    if (error) throw error;

    res.status(201).json({ message: "Them san thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi them san", error: error.message });
  }
};

// API PUT
export const suaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string; // Lay ID tren thanh URL

    const { danhSachKhungGio, ...dataCapNhatSan } = req.body;

    await sanModel.updateSanVaKhungGio(
      maSan,
      dataCapNhatSan,
      danhSachKhungGio || [],
    );

    res.status(200).json({ message: "Cap nhat san thanh cong!" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi cap nhat san", error: error.message });
  }
};

// API DELETE
export const xoaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;
    const { error } = await sanModel.Delete(maSan);
    if (error) {
      // 23503 là mã lỗi chuẩn của PostgreSQL/Supabase khi vi phạm ràng buộc dữ liệu
      if (error.code === "23503") {
        return res.status(400).json({
          message:
            "Không thể xóa sân này vì đã có lịch đặt sân hoặc phiếu thuê liên quan!",
        });
      }
      throw error;
    }

    res.status(200).json({ message: "Da xoa san thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi xoa san", error: error.message });
  }
};
