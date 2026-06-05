import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorhandler.js";
import { authRoutes } from "./routes/general/auth.routes.js";
import { superAdminAdminAccountRoutes } from "./routes/superadmin/adminaccount.routes.js";
import superAdminCosoRoutes from "./routes/superadmin/coso.route.js";
import superAdminSanRoute from "./routes/superadmin/san.route";
import superAdminDungCuRoute from "./routes/superadmin/dungcu.route";
import { loaiTheThaoRouter, loaiDungCuRouter } from "./routes/superadmin/loai.route";
import superAdminDoanhThuRoute from "./routes/superadmin/doanhthu.route";
import superAdminHoatDongRoute from "./routes/superadmin/hoatdong.route";
import superAdminPhieuNhapRoute from "./routes/superadmin/phieunhap.route";
import sanRoute from "./routes/admin/san.route";
import adminDungCuRoute from "./routes/admin/dungcu.route";
import adminDoanhThuRoute from "./routes/admin/doanhthu.route";
import adminHoatDongRoute from "./routes/admin/hoatdong.route";
import adminPhieuNhapRoute from "./routes/admin/phieunhap.route";
import adminPhieuTraRoute from "./routes/admin/phieutra.route";
import datSanCustomerRoute from "./routes/customer/datsan.route";
import uploadRoute from "./routes/general/upload.route";
import cosoRoute from "./routes/customer/coso.route";
import hangkhachhangRoute from "./routes/superadmin/hangkhachhang.route";
import khachhangRoute from "./routes/superadmin/khachhang.route";
import bookingCustomerRoute from "./routes/customer/booking.route.js";
import staffBookingRoute from "./routes/staff/booking.route.js";
import dungcuCustomerRoute from "./routes/customer/dungcu.route.js";
import profileCustomerRoute from "./routes/customer/profile.route.js";
import loaithethaoRoute from "./routes/superadmin/loaithethao.route.js";
import paymentRoute from "./routes/general/payment.route.js";

/** Application factory for HTTP server */
export function createApp() {
  const app = express();
  app.use(
    cors({
      origin: env.CORS_ORIGIN,
    }),
  );
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.status(200).json({ ok: true });
  });

  app.use("/auth", authRoutes);
  app.use("/superadmin/adminaccounts", superAdminAdminAccountRoutes);

  app.use("/superadmin/coso", superAdminCosoRoutes);
  app.use("/superadmin/san", superAdminSanRoute);
  app.use("/superadmin/dungcu", superAdminDungCuRoute);
  app.use("/superadmin/loaithethao", loaiTheThaoRouter);
  app.use("/superadmin/loaidungcu", loaiDungCuRouter);
  app.use("/superadmin/doanhthu", superAdminDoanhThuRoute);
  app.use("/superadmin/hoatdong", superAdminHoatDongRoute);
  app.use("/superadmin/phieunhap", superAdminPhieuNhapRoute);
  app.use("/admin/san", sanRoute);
  app.use("/admin/dungcu", adminDungCuRoute);
  app.use("/admin/doanhthu", adminDoanhThuRoute);
  app.use("/admin/hoatdong", adminHoatDongRoute);
  app.use("/admin/phieunhap", adminPhieuNhapRoute);
  app.use("/admin/phieutra", adminPhieuTraRoute);

  app.use("/customer/datsan", datSanCustomerRoute);
  app.use("/customer/coso", cosoRoute);
  app.use("/superadmin/hangkhachhang", hangkhachhangRoute);
  app.use("/superadmin/khachhang", khachhangRoute);

  app.use("/customer/booking", bookingCustomerRoute);
  app.use("/staff/booking", staffBookingRoute);
  app.use("/customer/dungcu", dungcuCustomerRoute);
  app.use("/customer/profile", profileCustomerRoute);
  app.use("/payments", paymentRoute);

  // Image upload endpoint: POST /upload/:type (coso | san | dungcu)
  app.use("/upload", uploadRoute);

  app.use("/superadmin/loaithethao", loaithethaoRoute);

  app.use(errorHandler);

  return app;
}
