import { Router } from "express";
import {
  locationValidationSchema,
  registrationSchema
} from "@geoqr/application/src/dto/events.schemas.js";
import {
  getPublicEventContext,
  registerForEvent,
  validateLocation
} from "@geoqr/application/src/services/access.service.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireRouteParam } from "../../utils/route-params.js";

export const accessRouter = Router();

accessRouter.get(
  "/:publicToken",
  asyncHandler(async (request, response) => {
    const publicToken = requireRouteParam(request.params.publicToken, "publicToken");
    const event = await getPublicEventContext(publicToken);
    response.json({ event });
  })
);

accessRouter.post(
  "/:publicToken/validate",
  asyncHandler(async (request, response) => {
    const publicToken = requireRouteParam(request.params.publicToken, "publicToken");
    const input = locationValidationSchema.parse(request.body);
    const result = await validateLocation(publicToken, input);
    response.json(result);
  })
);

accessRouter.post(
  "/:publicToken/register",
  asyncHandler(async (request, response) => {
    const publicToken = requireRouteParam(request.params.publicToken, "publicToken");
    const input = registrationSchema.parse(request.body);
    const result = await registerForEvent(publicToken, input);
    response.status(201).json(result);
  })
);
