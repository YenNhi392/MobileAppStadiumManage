import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorhandler.js";
import { authRoutes } from "./routes/general/auth.routes.js";
import { adminAccountRoutes } from "./routes/admin/adminaccount.routes.js";
import adminCosoRoutes from "./routes/admin/coso.route.js";
import adminSanRoute from "./routes/admin/san.route";
import adminDungCuRoute from "./routes/admin/dungcu.route";
import { loaiTheThaoRouter, loaiDungCuRouter } from "./routes/admin/loai.route";
import adminDoanhThuRoute from "./routes/admin/doanhthu.route";
import adminHoatDongRoute from "./routes/admin/hoatdong.route";
import adminPhieuNhapRoute from "./routes/admin/phieunhap.route";
import managerSanRoute from "./routes/manager/san.route";
import managerDungCuRoute from "./routes/manager/dungcu.route";
import managerDoanhThuRoute from "./routes/manager/doanhthu.route";
import managerHoatDongRoute from "./routes/manager/hoatdong.route";
import managerPhieuNhapRoute from "./routes/manager/phieunhap.route";
import managerPhieuTraRoute from "./routes/manager/phieutra.route";
import datSanCustomerRoute from "./routes/customer/datsan.route";
import uploadRoute from "./routes/general/upload.route";
import cosoRoute from "./routes/customer/coso.route";
import hangkhachhangRoute from "./routes/admin/hangkhachhang.route";
import khachhangRoute from "./routes/admin/khachhang.route";
import bookingCustomerRoute from "./routes/customer/booking.route.js";
import staffBookingRoute from "./routes/staff/booking.route.js";
import dungcuCustomerRoute from "./routes/customer/dungcu.route.js";
import profileCustomerRoute from "./routes/customer/profile.route.js";
import loaithethaoRoute from "./routes/admin/loaithethao.route.js";
import paymentRoute from "./routes/general/payment.route.js";
import thamsoRouter from "./routes/admin/thamso.route.js";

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
  app.use("/admin/adminaccounts", adminAccountRoutes);

  app.use("/admin/coso", adminCosoRoutes);
  app.use("/admin/san", adminSanRoute);
  app.use("/admin/dungcu", adminDungCuRoute);
  app.use("/admin/loaithethao", loaiTheThaoRouter);
  app.use("/admin/loaidungcu", loaiDungCuRouter);
  app.use("/admin/doanhthu", adminDoanhThuRoute);
  app.use("/admin/hoatdong", adminHoatDongRoute);
  app.use("/admin/phieunhap", adminPhieuNhapRoute);
  app.use("/manager/san", managerSanRoute);
  app.use("/manager/dungcu", managerDungCuRoute);
  app.use("/manager/doanhthu", managerDoanhThuRoute);
  app.use("/manager/hoatdong", managerHoatDongRoute);
  app.use("/manager/phieunhap", managerPhieuNhapRoute);
  app.use("/manager/phieutra", managerPhieuTraRoute);

  app.use("/customer/datsan", datSanCustomerRoute);
  app.use("/customer/coso", cosoRoute);
  app.use("/admin/hangkhachhang", hangkhachhangRoute);
  app.use("/admin/khachhang", khachhangRoute);
  app.use("/admin/thamso", thamsoRouter);

  app.use("/customer/booking", bookingCustomerRoute);
  app.use("/staff/booking", staffBookingRoute);
  app.use("/customer/dungcu", dungcuCustomerRoute);
  app.use("/customer/profile", profileCustomerRoute);
  app.use("/payments", paymentRoute);

  // Image upload endpoint: POST /upload/:type (coso | san | dungcu)
  app.use("/upload", uploadRoute);

  app.use("/admin/loaithethao", loaithethaoRoute);

  app.use(errorHandler);

  return app;
}
