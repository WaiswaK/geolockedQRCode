import cors from "cors";
import express from "express";
import helmetModule from "helmet";
import morgan from "morgan";
import { env } from "@geoqr/infrastructure/src/config/env.js";
import { errorHandler } from "../middleware/error-handler.js";
import { apiRouter } from "../routes/index.js";

const helmet = ("default" in helmetModule ? helmetModule.default : helmetModule) as typeof import("helmet").default;

function getAllowedOrigins() {
  return env.CORS_ORIGIN.split(",")
    .map((origin) => origin.trim())
    .filter((origin) => origin.length > 0);
}

export function createApp() {
  const app = express();
  const allowedOrigins = getAllowedOrigins();

  app.use(helmet());
  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          callback(null, true);
          return;
        }

        callback(new Error(`Origin ${origin} is not allowed by CORS.`));
      }
    })
  );
  app.use(morgan("dev"));
  app.use(express.json());

  app.get("/", (_request, response) => {
    response.json({
      name: "Geo Locked QR Registration API",
      version: "0.1.0",
      endpoints: {
        health: "/api/health",
        events: "/api/events",
        access: "/api/access/:publicToken"
      }
    });
  });

  app.use("/api", apiRouter);
  app.use(errorHandler);

  return app;
}

const app = createApp();

export default app;
