/** Application factory — plug in Express (or framework) when ready. */
import express from "express";
import cors from "cors"; // Middleware giup mo cua cho Frontend goi API

// import routes
import adminCosoRoute from "./routes/superadmin/coso.route";

export const createApp = () => {
  // khoi tao Express
  const app = express();

  // Cau hinh middleware
  app.use(cors()); // Cho phep Frontend o dia chi khac goi API
  app.use(express.json()); // Cho phep API nhan duoc du lieu dang JSON tu Frontend

  // Dinh nghia route cho admin/coso
  app.use("/api/superadmin/coso", adminCosoRoute);

  return app;
};
