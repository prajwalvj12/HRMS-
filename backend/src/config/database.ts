import { PrismaClient } from "@prisma/client";
import { logger } from "./logger";

const prisma = new PrismaClient({
  log: [
    { emit: "event", level: "query" },
    { emit: "event", level: "error" },
    { emit: "event", level: "info" },
    { emit: "event", level: "warn" },
  ],
});

// Log Prisma queries in development
if (process.env.NODE_ENV === "development") {
  prisma.$on("query", (e: any) => {
    logger.debug({ query: e.query, params: e.params }, "Database Query");
  });
}

prisma.$on("error", (e: any) => {
  logger.error(e, "Database Error");
});

export default prisma;

