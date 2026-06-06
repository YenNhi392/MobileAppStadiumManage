import { Request, Response } from "express";
import { asyncHandler } from "../../common/asynchandler.js";
import { HttpError } from "../../common/httperror.js";
import {
  createAdminAccount,
  getAdminManagementOverview,
  getAdminAccountById,
  DeleteAdminAccount,
  updateAdminAccount,
} from "../../modules/adminaccount/adminaccount.service.js";

export const createAdminAccountController = asyncHandler(
  async (req: Request, res: Response) => {
    const actorUserId = req.authUser?.userId;
    if (!actorUserId) {
      throw new HttpError(401, "Unauthorized");
    }

    const { username, email, password, hovaten, sdt, macs, role, hinhanh } =
      req.body as {
        username?: string;
        email?: string;
        password?: string;
        hovaten?: string;
        sdt?: string;
        macs?: string;
        role?: "admin" | "staff";
        hinhanh?: string;
      };

    if (!username || !password || !hovaten || !sdt || !macs) {
      throw new HttpError(
        400,
        "username, password, hovaten, sdt, macs are required",
      );
    }

    const created = await createAdminAccount(actorUserId, {
      username,
      email,
      password,
      hovaten,
      sdt,
      macs,
      role,
      hinhanh,
    });

    res.status(201).json(created);
  },
);

export const listAdminAccountsController = asyncHandler(
  async (req: Request, res: Response) => {
    const actorUserId = req.authUser?.userId;
    if (!actorUserId) {
      throw new HttpError(401, "Unauthorized");
    }

    const search =
      typeof req.query.search === "string" ? req.query.search : undefined;
    const data = await getAdminManagementOverview(actorUserId, search);
    res.status(200).json(data);
  },
);

export const getAdminAccountDetailController = asyncHandler(
  async (req: Request, res: Response) => {
    const actorUserId = req.authUser?.userId;
    if (!actorUserId) {
      throw new HttpError(401, "Unauthorized");
    }

    const userid = String(req.params.userid);
    const data = await getAdminAccountById(actorUserId, userid);
    res.status(200).json(data);
  },
);

export const updateAdminAccountController = asyncHandler(
  async (req: Request, res: Response) => {
    const actorUserId = req.authUser?.userId;
    if (!actorUserId) {
      throw new HttpError(401, "Unauthorized");
    }
    const userid = String(req.params.userid);
    const { hovaten, sdt, macs, hinhanh } = req.body as {
      hovaten?: string;
      sdt?: string;
      macs?: string;
      hinhanh?: string;
    };

    if (!hovaten && !sdt && !macs && typeof hinhanh === "undefined") {
      throw new HttpError(400, "At least one field must be provided");
    }

    const data = await updateAdminAccount(actorUserId, userid, {
      hovaten,
      sdt,
      macs,
      hinhanh,
    });

    res.status(200).json(data);
  },
);

export const deleteAdminAccountController = asyncHandler(
  async (req: Request, res: Response) => {
    const actorUserId = req.authUser?.userId;
    if (!actorUserId) {
      throw new HttpError(401, "Unauthorized");
    }
    const userid = String(req.params.userid);
    const result = await DeleteAdminAccount(actorUserId, userid);
    res.status(200).json(result);
  },
);
