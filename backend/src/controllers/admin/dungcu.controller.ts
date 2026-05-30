import { Request, Response } from "express";
import { asyncHandler } from "../../common/asynchandler";
import { HttpError } from "../../common/httperror";
import * as dungcuModel from "../../modules/dungcu.model";

function getBodyName(body: dungcuModel.CreateEquipmentInput) {
  return (
    body.tendc ||
    body.TenDC ||
    body.tendungcu ||
    body.TenDungCu ||
    ""
  ).trim();
}

function hasTypeInfo(body: dungcuModel.CreateEquipmentInput) {
  return Boolean(
    body.maloaidc ||
      body.MaLoaiDC ||
      body.tenloaidc ||
      body.TenLoaiDC ||
      body.maloaitt ||
      body.MaLoaiTT ||
      body.loaithethao ||
      body.tenloaitt ||
      body.TenLoaiTT,
  );
}

export const getAllDungCu = asyncHandler(async (req: Request, res: Response) => {
  const { data, error } = await dungcuModel.findAll(req.query);
  if (error) {
    throw error;
  }

  res.status(200).json({ message: "Lay danh sach dung cu thanh cong", data });
});

export const getThongKeDungCu = asyncHandler(async (req: Request, res: Response) => {
  const macs = typeof req.query.macs === "string" ? req.query.macs : undefined;
  const data = await dungcuModel.getThongKeDungCu(macs);
  res.status(200).json({ message: "Lay thong ke dung cu thanh cong", data });
});

export const getAllLoaiDungCu = asyncHandler(async (_req: Request, res: Response) => {
  const data = await dungcuModel.getAllLoaiDungCu();
  res.status(200).json({ message: "Lay danh sach loai dung cu thanh cong", data });
});

export const getDungCuById = asyncHandler(async (req: Request, res: Response) => {
  const maDC = String(req.params.id ?? "").trim();
  const { data, error } = await dungcuModel.findById(maDC);
  if (error) {
    throw error;
  }

  if (!data) {
    throw new HttpError(404, "Khong tim thay dung cu");
  }

  res.status(200).json({ message: "Lay chi tiet dung cu thanh cong", data });
});

export const createDungCu = asyncHandler(async (req: Request, res: Response) => {
  const body = req.body as dungcuModel.CreateEquipmentInput;

  if (!(body.macs || body.MaCS)) {
    throw new HttpError(400, "macs la bat buoc");
  }

  if (!getBodyName(body)) {
    throw new HttpError(400, "Ten dung cu la bat buoc");
  }

  if (!hasTypeInfo(body)) {
    throw new HttpError(400, "maloaidc, tenloaidc hoac loaithethao la bat buoc");
  }

  const { data, error } = await dungcuModel.create(body);
  if (error) {
    throw error;
  }

  res.status(201).json({ message: "Them dung cu thanh cong", data });
});

export const updateDungCu = asyncHandler(async (req: Request, res: Response) => {
  const maDC = String(req.params.id ?? "").trim();
  const body = req.body as dungcuModel.UpdateEquipmentInput;

  if (Object.keys(body).length === 0) {
    throw new HttpError(400, "Can it nhat mot truong de cap nhat");
  }

  const { data, error } = await dungcuModel.update(maDC, body);
  if (error) {
    throw error;
  }

  if (!data) {
    throw new HttpError(404, "Khong tim thay dung cu");
  }

  res.status(200).json({ message: "Cap nhat dung cu thanh cong", data });
});

export const deleteDungCu = asyncHandler(async (req: Request, res: Response) => {
  const maDC = String(req.params.id ?? "").trim();

  try {
    const { data, error } = await dungcuModel.Delete(maDC);
    if (error) {
      throw error;
    }

    res.status(200).json({ message: "Xoa dung cu thanh cong", data });
  } catch (error: any) {
    if (error?.code === "23503") {
      throw new HttpError(
        400,
        "Khong the xoa dung cu nay vi dang co du lieu thue/tra hoac phieu nhap lien quan",
      );
    }

    throw error;
  }
});

export const getEquipmentListController = getAllDungCu;
export const getEquipmentDetailController = getDungCuById;
export const createEquipmentController = createDungCu;
export const updateEquipmentController = updateDungCu;
export const deleteEquipmentController = deleteDungCu;
