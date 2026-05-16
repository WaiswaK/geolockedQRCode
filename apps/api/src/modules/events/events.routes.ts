import { Router } from "express";
import { createEventSchema } from "@geoqr/application/src/dto/events.schemas.js";
import {
  createEvent,
  listEventRegistrations,
  listEvents
} from "@geoqr/application/src/services/events.service.js";
import { asyncHandler } from "../../middleware/async-handler.js";
import { requireRouteParam } from "../../utils/route-params.js";

export const eventsRouter = Router();

eventsRouter.get(
  "/",
  asyncHandler(async (_request, response) => {
    const events = await listEvents();
    response.json({ events });
  })
);

eventsRouter.post(
  "/",
  asyncHandler(async (request, response) => {
    const input = createEventSchema.parse(request.body);
    const event = await createEvent(input);
    response.status(201).json({ event });
  })
);

eventsRouter.get(
  "/:eventId/registrations",
  asyncHandler(async (request, response) => {
    const eventId = requireRouteParam(request.params.eventId, "eventId");
    const registrations = await listEventRegistrations(eventId);
    response.json({ registrations });
  })
);
