import { Request, Response } from 'express';
import { asyncHandler } from '../../common/asynchandler.js';
import { HttpError } from '../../common/httperror.js';
import * as hoatdongModel from '../../modules/admin/hoatdong.model.js';

/**
 * Manager phiếu trả dụng cụ controller – chỉ xem (không sửa / xóa).
 * Lọc theo cơ sở của quản lý (macs gửi qua query).
 */

/** GET /manager/phieutra?macs= */
export const getDanhSach = asyncHandler(async (req: Request, res: Response) => {
  const macs = req.query.macs as string | undefined;
  if (!macs) {
    res.json({ message: 'OK', data: [] });
    return;
  }
  const { data, error } = await hoatdongModel.getAllPhieuTra(macs);
  if (error) throw error;
  res.json({ message: 'OK', data: data ?? [] });
});

/** GET /manager/phieutra/:id */
export const getChiTiet = asyncHandler(async (req: Request, res: Response) => {
  const id = req.params.id as string;
  if (!id) throw new HttpError(400, 'Thiếu mã phiếu trả.');

  const { data, error } = await hoatdongModel.getPhieuTraById(id);
  if (error) throw error;
  if (!data) throw new HttpError(404, 'Không tìm thấy phiếu trả.');

  res.json({ message: 'OK', data });
});
