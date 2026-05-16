import { env } from "@geoqr/infrastructure/src/config/env.js";
import { prisma } from "@geoqr/infrastructure/src/database/prisma.js";

async function main() {
  const eventCount = await prisma.event.count();

  if (eventCount > 0) {
    console.log("Seed skipped because events already exist.");
    return;
  }

  const startsAt = new Date(Date.now() - 15 * 60 * 1000);
  const endsAt = new Date(Date.now() + 6 * 60 * 60 * 1000);
  const publicToken = crypto.randomUUID().replaceAll("-", "");

  await prisma.event.create({
    data: {
      name: "Geo Locked Demo Registration",
      description: "A sample event to test on-site QR check-in with a location fence.",
      venueName: "Demo Venue",
      latitude: 0.347596,
      longitude: 32.58252,
      radiusMeters: 150,
      startsAt,
      endsAt,
      qrCode: {
        create: {
          publicToken,
          accessUrl: `${env.WEB_APP_URL.replace(/\/$/, "")}/check-in/${publicToken}`
        }
      }
    }
  });

  console.log("Seeded a demo geo-locked event.");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
