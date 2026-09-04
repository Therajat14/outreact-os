import "dotenv/config";
import { createServiceApp, bootService } from "@repo/backend";
import { emailRoutes } from "./routes/emails.js";
import { emailAccountRoutes } from "./routes/email-accounts.js";
import { trackRoutes } from "./routes/track.js";

const app = createServiceApp({
  name: "email",
  port: Number(process.env.PORT ?? 3103),
  routes: (app) => {
    app.use("/api/v1/emails", emailRoutes);
    app.use("/api/v1/email-accounts", emailAccountRoutes);
    app.use("/api/v1/track", trackRoutes);
  },
});

const port = Number(process.env.PORT ?? 3103);
bootService(app, "email", port);
