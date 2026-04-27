/** Application factory — plug in Express (or framework) when ready. */
import express from "express";
import cors from "cors"; // Middleware giup mo cua cho Frontend goi API

// import routes
import adminCosoRoute from "./routes/superadmin/coso.route";
import sanRoute from "./routes/admin/san.route";

export const createApp = () => {
  // khoi tao Express
  const app = express();

  // Cau hinh middleware
  app.use(cors()); // Cho phep Frontend o dia chi khac goi API
  app.use(express.json()); // Cho phep API nhan duoc du lieu dang JSON tu Frontend

  // Dinh nghia route cho superadmin/coso
  app.use("/api/superadmin/coso", adminCosoRoute);

  // Dinh nghia route cho admin/san
  app.use("/api/admin/san", sanRoute);

  return app;
};
