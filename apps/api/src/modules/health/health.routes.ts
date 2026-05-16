import { Router } from "express";

export const healthRouter = Router();

healthRouter.get("/", (_request, response) => {
  response.json({
    status: "ok",
    service: "geo-locked-qr-api",
    timestamp: new Date().toISOString()
  });
});
