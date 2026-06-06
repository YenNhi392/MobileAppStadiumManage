import { Request, Response } from 'express';
import * as cosoModel from '../../modules/customer/coso.model';

const formatCoSoList = (branches: any[] = []) => {
  return branches.map((cs: any) => {
    const rawSports = cs.san?.map((item: any) => item.loaithethao?.tenloaithethao) || [];
    const uniqueSports = [...new Set(rawSports)].filter(Boolean);

    return {
      macs: cs.macs,
      tencs: cs.tencs,
      diachi: cs.diachi,
      hinhanh: cs.hinhanh,
      tinh: cs.tinh ?? null,
      GioMC: cs.GioMC ?? null,
      GioDC: cs.GioDC ?? null,
      giaThapNhat: cs.giaThapNhat ?? null,
      loaithethao: uniqueSports,
    };
  });
};

export const layDanhSachCoSo = async (req: Request, res: Response) => {
  try {
    const { data, error } = await cosoModel.getDanhSachCoSoCustomer();
    if (error) {
      throw error;
    }

    return res.status(200).json(formatCoSoList(data ?? []));
  } catch (error: any) {
    return res.status(500).json({
      message: 'Lỗi khi lấy danh sách cơ sở',
      error: error.message,
    });
  }
};

export const timKiemCoSo = async (req: Request, res: Response) => {
  try {
    const { q, tinh, loaithethao } = req.query;

    const { data, error } = await cosoModel.searchCoSo({
      q: q as string | undefined,
      tinh: tinh as string | undefined,
      loaithethao: loaithethao as string | undefined,
    });

    if (error) {
      throw error;
    }

    return res.status(200).json(formatCoSoList(data ?? []));
  } catch (error: any) {
    return res.status(500).json({
      message: 'Lỗi khi tìm kiếm cơ sở',
      error: error.message,
    });
  }
};
