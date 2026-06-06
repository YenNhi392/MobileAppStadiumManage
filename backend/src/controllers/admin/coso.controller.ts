import { Request, Response } from "express";
// vao module/coso de goi file coso.model.ts
import * as cosoModel from "../../modules/coso.model";

type CosoWithOperatingState = {
  trangthai?: string | null;
  GioMC?: string | null;
  GioDC?: string | null;
  isOpenNow: boolean;
  operatingStatusLabel: string;
};

function toMinutes(value?: string | null): number | null {
  if (!value) {
    return null;
  }

  const [hoursText, minutesText] = value.split(":");
  const hours = Number(hoursText);
  const minutes = Number(minutesText);
  if (Number.isNaN(hours) || Number.isNaN(minutes)) {
    return null;
  }

  return hours * 60 + minutes;
}

function isActiveStatus(value?: string | null): boolean {
  if (!value) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return (
    normalized === "active" ||
    normalized.includes("hoat dong") ||
    normalized.includes("hoạt động")
  );
}

function isMaintenanceStatus(value?: string | null): boolean {
  if (!value) {
    return false;
  }

  const normalized = value.trim().toLowerCase();
  return (
    normalized.includes("maintenance") ||
    normalized.includes("bao tri") ||
    normalized.includes("bảo trì")
  );
}

function getOperatingState<
  T extends {
    trangthai?: string | null;
    GioMC?: string | null;
    GioDC?: string | null;
  },
>(item: T): CosoWithOperatingState {
  if (isMaintenanceStatus(item.trangthai)) {
    return {
      ...item,
      isOpenNow: false,
      operatingStatusLabel: "Bảo trì",
    };
  }

  if (!isActiveStatus(item.trangthai)) {
    return {
      ...item,
      isOpenNow: false,
      operatingStatusLabel: "Đóng cửa",
    };
  }

  const openMinutes = toMinutes(item.GioMC);
  const closeMinutes = toMinutes(item.GioDC);
  if (openMinutes === null || closeMinutes === null) {
    return {
      ...item,
      isOpenNow: false,
      operatingStatusLabel: "Đóng cửa",
    };
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const isOpenNow =
    openMinutes <= closeMinutes
      ? currentMinutes >= openMinutes && currentMinutes <= closeMinutes
      : currentMinutes >= openMinutes || currentMinutes <= closeMinutes;

  return {
    ...item,
    isOpenNow,
    operatingStatusLabel: isOpenNow ? "Đang mở cửa" : "Đóng cửa",
  };
}

// API GET
export const getDanhSach = async (req: Request, res: Response) => {
  try {
    const data = await cosoModel.getAllCoso();
    res.status(200).json({
      message: "Lay data thanh cong",
      data: data.map((item) => getOperatingState(item)),
    });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi lay data", error: error.message });
  }
};

export const getDanhSachLoaiTheThao = async (req: Request, res: Response) => {
  try {
    const sports = await cosoModel.getAllSports();
    res.status(200).json({
      message: "Lay danh sach loai the thao thanh cong",
      data: sports,
    });
  } catch (error: any) {
    res
      .status(500)
      .json({
        message: "Loi khi lay danh sach loai the thao",
        error: error.message,
      });
  }
};

export const getDanhSachLoaiTheThaoTheoCoSo = async (
  req: Request,
  res: Response,
) => {
  try {
    const data = await cosoModel.getFacilitySportsMap();
    res.status(200).json({
      message: "Lay danh sach loai the thao theo co so thanh cong",
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      message: "Loi khi lay danh sach loai the thao theo co so",
      error: error.message,
    });
  }
};

export const getDanhSachSanTheoCoSo = async (req: Request, res: Response) => {
  try {
    const facilityId = String(req.params.id ?? "").trim();
    if (!facilityId) {
      res.status(400).json({ message: "Thiếu mã cơ sở" });
      return;
    }
    const data = await cosoModel.getCourtsByFacilityId(facilityId);
    res.status(200).json({
      message: "Lay danh sach san theo co so thanh cong",
      data,
    });
  } catch (error: any) {
    res.status(500).json({
      message: "Loi khi lay danh sach san theo co so",
      error: error.message,
    });
  }
};

// API GET (chi tiet 1 co so)
export const getChiTiet = async (req: Request, res: Response) => {
  try {
    const maCS = String(req.params.id ?? "").trim();
    if (!maCS) {
      res.status(400).json({ message: "Thiếu mã cơ sở" });
      return;
    }
    const data = await cosoModel.getCosoById(maCS);
    res.status(200).json({
      message: "Lay chi tiet co so thanh cong",
      data: getOperatingState(data),
    });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi lay chi tiet co so", error: error.message });
  }
};

// API POST
export const themCoso = async (req: Request, res: Response) => {
  try {
    const dataMoi = req.body; // Lay data tu React/App gui len
    const created = await cosoModel.createCoso(dataMoi);
    res.status(201).json({ message: "Them co so thanh cong!", data: created });
  } catch (error: any) {
    res
      .status(500)
      .json({ message: "Loi khi them co so", error: error.message });
  }
};

// API PUT
export const suaCoso = async (req: Request, res: Response) => {
  try {
    const maCS = req.params.id as string; // Lay ID tren thanh URL
    const dataCapNhat = req.body;
    await cosoModel.updateCoso(maCS, dataCapNhat);
    res.status(200).json({ message: "Cap nhat thanh cong!" });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi cap nhat", error: error.message });
  }
};

// API DELETE
export const xoaCoso = async (req: Request, res: Response) => {
  try {
    const maCS = req.params.id as string;
    await cosoModel.deleteCoso(maCS);
    res.status(200).json({ message: "Da xoa co so thanh cong!" });
  } catch (error: any) {
    if (error.code === "23503") {
      return res.status(400).json({
        message:
          "Không thể xóa Cơ sở này vì đang có dữ liệu liên kết (ví dụ: Sân bóng, Nhân viên...)!",
      });
    }
    res.status(500).json({ message: "Loi khi xoa", error: error.message });
  }
};

// API POST: Tìm kiếm cơ sở có sân trống
export const searchSanTrong = async (req: Request, res: Response) => {
  try {
    const { date, timeFrom, timeTo, sports, city, district } = req.body;

    // Validate bắt buộc phải có Ngày và Khung giờ
    if (!date || !timeFrom || !timeTo) {
      return res.status(400).json({ 
        message: "Vui lòng chọn đầy đủ Ngày, Giờ bắt đầu và Giờ kết thúc." 
      });
    }

    // Gọi model để lấy dữ liệu
    const data = await cosoModel.getDanhSachSanTrong({
      ngay: date,
      giobd: timeFrom,
      giokt: timeTo,
      sports,
      city,
      district
    });

    return res.status(200).json({ 
      message: "Tìm kiếm sân trống thành công!", 
      data 
    });
  } catch (error: any) {
    return res.status(500).json({ 
      message: "Lỗi khi tìm kiếm sân trống", 
      error: error.message 
    });
  }
};