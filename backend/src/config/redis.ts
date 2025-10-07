import Redis from "ioredis";
import { logger } from "./logger";

let redis: Redis | null = null;

// Only create Redis connection if Redis URL is provided
if (process.env.REDIS_URL || process.env.NODE_ENV === "production") {
  redis = new Redis(process.env.REDIS_URL || "redis://localhost:6379", {
    maxRetriesPerRequest: 3,
    retryStrategy(times) {
      if (times > 3) {
        logger.warn("Redis connection failed after 3 retries, continuing without Redis");
        return null; // Stop retrying
      }
      const delay = Math.min(times * 50, 2000);
      return delay;
    },
  });

  redis.on("connect", () => {
    logger.info("✅ Redis connected successfully");
  });

  redis.on("error", (err) => {
    logger.warn("Redis connection error (continuing without Redis):", err.message);
  });
} else {
  logger.info("ℹ️  Redis not configured, running without Redis (single instance mode)");
}

export const redisClient = redis;
export default redis;

