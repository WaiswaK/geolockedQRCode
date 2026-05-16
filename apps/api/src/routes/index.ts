import { Router } from "express";
import { accessRouter } from "../modules/access/access.routes.js";
import { eventsRouter } from "../modules/events/events.routes.js";
import { healthRouter } from "../modules/health/health.routes.js";

export const apiRouter = Router();

apiRouter.use("/health", healthRouter);
apiRouter.use("/events", eventsRouter);
apiRouter.use("/access", accessRouter);
