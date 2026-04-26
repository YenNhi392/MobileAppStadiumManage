import { Request, Response } from "express";
// vao module/coso de goi file coso.model.ts
import * as cosoModel from "../../modules/coso/coso.model";

// API GET
export const getDanhSach = async (req: Request, res: Response) => {
  try {
    const data = await cosoModel.getAllCoso();
    res.status(200).json({ message: "Lay data thanh cong", data: data });
  } catch (error: any) {
    res.status(500).json({ message: "Loi khi lay data", error: error.message });
  }
};

// API POST
export const themCoso = async (req: Request, res: Response) => {
  try {
    const dataMoi = req.body; // Lay data tu React/App gui len
    await cosoModel.createCoso(dataMoi);
    res.status(201).json({ message: "Them co so thanh cong!" });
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
    res.status(500).json({ message: "Loi khi xoa", error: error.message });
  }
};
