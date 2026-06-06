import { Request, Response } from 'express';
import { dungCuModel } from '../../modules/customer/dungcu.model';

export const layDanhSachDungCu = async (req: Request, res: Response) => {
  try {
    const { macs, search, loai, date, gioBd, gioKt } = req.query;

    const [dungCuResult, loaiResult] = await Promise.all([
      dungCuModel.getAllDungCu(
        macs as string,
        search as string,
        loai as string,
        date as string,
        gioBd as string,
        gioKt as string,
      ),
      dungCuModel.getLoaiTheThao()
    ]);

    if (dungCuResult.error) throw dungCuResult.error;
    if (loaiResult.error) throw loaiResult.error;

    res.status(200).json({
      success: true,
      data: {
        categories: loaiResult.data, 
        equipments: dungCuResult.data 
      }
    });
  } catch (error: any) {
    console.error('Lỗi khi lấy danh sách dụng cụ:', error);
    res.status(500).json({ 
      success: false, 
      message: 'Lỗi server khi tải dụng cụ',
      error: error.message 
    });
  }
};