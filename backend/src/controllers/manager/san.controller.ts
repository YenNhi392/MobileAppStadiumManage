import { Request, Response } from "express";
import * as sanModel from "../../modules/san.model";

/** Đưa tenloaithethao từ quan hệ join lên cấp gốc cho FE dễ đọc */
const flattenLoaiTheThao = (row: any) => {
  if (!row) return row;
  const ten = row.loaithethao?.tenloaithethao ?? row.tenloaithethao ?? null;
  const { loaithethao, ...rest } = row;

  // Đơn giá hiển thị: ưu tiên dongiathuesan; nếu chưa có thì lấy giá thấp nhất
  // trong các khung giờ (giúp sân tạo qua quản lý vẫn hiện được giá).
  let dongia = rest.dongiathuesan;
  if (dongia == null || Number(dongia) === 0) {
    const kg = Array.isArray(rest.khunggio) ? rest.khunggio : [];
    const gia = kg.map((k: any) => Number(k?.giathue)).filter((g: number) => g > 0);
    if (gia.length) dongia = Math.min(...gia);
  }

  return { ...rest, tenloaithethao: ten, dongiathuesan: dongia ?? null };
};

// API GET (Lấy thống kê thông tin về các sân)
export const getThongKe = async (req: Request, res: Response) => {
  try {
    const macs = req.query.macs as string;
    const { data, error } = await sanModel.getThongKeSan(macs);
    if (error) throw error;

    const thongke = {
      tongSo: data.length,
      hoatDong: data.filter((s) => s.trangthai === "Hoạt động").length,
      baoTri: data.filter(
        (s) => s.trangthai === "Bảo trì" || s.trangthai === "Tạm đóng",
      ).length,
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

    res.status(200).json({
      message: "Lay data thanh cong",
      data: (data ?? []).map(flattenLoaiTheThao),
    });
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

    res
      .status(200)
      .json({ message: "Lay chi tiet thanh cong", data: flattenLoaiTheThao(data) });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi lay chi tiet", error: error.message });
  }
};

// API POST
export const themSan = async (req: Request, res: Response) => {
  try {
    const { tenloaithethao, maloaithethao, ...rest } = req.body;

    // Cho phép FE gửi tên loại thể thao -> tự tìm/tạo maloaithethao
    let maLoai = maloaithethao;
    if (!maLoai && tenloaithethao) {
      maLoai = await sanModel.timHoacTaoLoaiTheThao(tenloaithethao);
    }

    const { data, error } = await sanModel.create({
      ...rest,
      ...(maLoai ? { maloaithethao: maLoai } : {}),
    });
    if (error) throw error;

    res.status(201).json({ message: "Them san thanh cong!", data });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi them san", error: error.message });
  }
};

// API PUT
export const suaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;

    const { danhSachKhungGio, tenloaithethao, maloaithethao, ...dataCapNhatSan } =
      req.body;

    let maLoai = maloaithethao;
    if (!maLoai && tenloaithethao) {
      maLoai = await sanModel.timHoacTaoLoaiTheThao(tenloaithethao);
    }

    await sanModel.updateSanVaKhungGio(
      maSan,
      { ...dataCapNhatSan, ...(maLoai ? { maloaithethao: maLoai } : {}) },
      danhSachKhungGio,
    );

    res.status(200).json({ message: "Cap nhat san thanh cong!" });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi cap nhat san", error: error.message });
  }
};

// API DELETE (xóa mềm)
export const xoaSan = async (req: Request, res: Response) => {
  try {
    const maSan = req.params.id as string;
    const { error } = await sanModel.Delete(maSan);
    if (error) {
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
