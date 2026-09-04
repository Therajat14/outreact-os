import "dotenv/config";
import { createServiceApp, bootService, logger } from "@repo/backend";
import { authRoutes } from "./routes/auth.js";
import { profileRoutes } from "./routes/profile.js";

const app = createServiceApp({
  name: "auth",
  port: Number(process.env.PORT ?? 3101),
  routes: (app) => {
    app.use("/api/v1/auth", authRoutes);
    app.use("/api/v1/profile", profileRoutes);
  },
});

bootService(app, "auth", Number(process.env.PORT ?? 3101));
logger.info("auth service bootstrap complete");
