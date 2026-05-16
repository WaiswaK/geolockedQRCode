import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { HttpError } from "@geoqr/shared/src/utils/http-error.js";

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction
) {
  if (error instanceof ZodError) {
    return response.status(400).json({
      message: "Validation failed.",
      issues: error.issues
    });
  }

  if (error instanceof HttpError) {
    return response.status(error.statusCode).json({
      message: error.message,
      details: error.details
    });
  }

  console.error(error);
  return response.status(500).json({
    message: "An unexpected server error occurred."
  });
}
