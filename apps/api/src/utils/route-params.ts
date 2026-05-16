import { HttpError } from "@geoqr/shared/src/utils/http-error.js";

export function requireRouteParam(
  value: string | string[] | undefined,
  name: string
) {
  if (typeof value !== "string" || value.trim() === "") {
    throw new HttpError(400, `Missing route parameter: ${name}.`);
  }

  return value;
}
