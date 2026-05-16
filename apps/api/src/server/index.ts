import app from "./app.js";
import { env } from "@geoqr/infrastructure/src/config/env.js";
import { prisma } from "@geoqr/infrastructure/src/database/prisma.js";

const server = app.listen(env.API_PORT, () => {
  console.log(`Geo Locked QR API listening on http://localhost:${env.API_PORT}`);
});

async function shutdown(signal: string) {
  console.log(`Received ${signal}, shutting down gracefully.`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => {
  void shutdown("SIGINT");
});

process.on("SIGTERM", () => {
  void shutdown("SIGTERM");
});
