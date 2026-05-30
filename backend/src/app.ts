import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import { errorHandler } from "./middlewares/errorhandler.js";
import { authRoutes } from "./routes/general/auth.routes.js";
import { superAdminAdminAccountRoutes } from "./routes/superadmin/adminaccount.routes.js";
import superAdminCosoRoutes from "./routes/superadmin/coso.route.js";
import sanRoute from "./routes/admin/san.route";
import dungcuRoute from "./routes/admin/dungcu.route.js";
import datSanCustomerRoute from "./routes/customer/datsan.route";
import uploadRoute from "./routes/general/upload.route";
import cosoRoute from "./routes/customer/coso.route";
import hangkhachhangRoute from "./routes/superadmin/hangkhachhang.route";
import khachhangRoute from "./routes/superadmin/khachhang.route";
import bookingCustomerRoute from "./routes/customer/booking.route.js";
import dungcuCustomerRoute from "./routes/customer/dungcu.route.js";
import profileCustomerRoute from "./routes/customer/profile.route.js";
import loaithethaoRoute from "./routes/superadmin/loaithethao.route.js";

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
  app.use("/admin/san", sanRoute);
  app.use("/admin/dungcu", dungcuRoute);

  app.use("/customer/datsan", datSanCustomerRoute);
  app.use("/customer/coso", cosoRoute);
  app.use("/superadmin/hangkhachhang", hangkhachhangRoute);
  app.use("/superadmin/khachhang", khachhangRoute);

  app.use("/customer/booking", bookingCustomerRoute);
  app.use("/customer/dungcu", dungcuCustomerRoute);
  app.use("/customer/profile", profileCustomerRoute);

  // Image upload endpoint: POST /upload/:type (coso | san | dungcu)
  app.use("/upload", uploadRoute);

  app.use("/superadmin/loaithethao", loaithethaoRoute);

  app.use(errorHandler);

  return app;
}
