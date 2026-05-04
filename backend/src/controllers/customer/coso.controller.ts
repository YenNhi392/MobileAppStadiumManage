import { Request, Response } from "express";
import * as cosoModel from "../../modules/customer/coso.model";

export const layDanhSachCoSo = async (req: Request, res: Response) => {
  try {
    const { data, error } = await cosoModel.getDanhSachCoSoCustomer();

    if (error) throw error;

    res.status(200).json(data);
  } catch (error: any) {
    res.status(500).json({
      message: "Lỗi khi lấy danh sách cơ sở",
      error: error.message,
    });
  }
};
