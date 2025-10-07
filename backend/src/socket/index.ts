import { Server as HttpServer } from "http";
import { Server, Socket } from "socket.io";
import { createAdapter } from "@socket.io/redis-adapter";
import { redisClient } from "../config/redis";
import { verifyAccessToken } from "../utils/jwt";
import { logger } from "../config/logger";

export interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: string;
}

let io: Server;

export const initializeSocket = (httpServer: HttpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || "http://localhost:3000",
      credentials: true,
    },
    pingTimeout: 60000,
    pingInterval: 25000,
  });

  // Redis adapter for horizontal scaling (optional)
  if (redisClient) {
    try {
      const pubClient = redisClient.duplicate();
      const subClient = redisClient.duplicate();

      Promise.all([pubClient.connect(), subClient.connect()])
        .then(() => {
          io.adapter(createAdapter(pubClient, subClient));
          logger.info("✅ Socket.io Redis adapter connected");
        })
        .catch((error) => {
          logger.warn("Socket.io Redis adapter not available, using in-memory adapter", error);
        });
    } catch (error) {
      logger.warn("Socket.io running without Redis adapter (single instance mode)");
    }
  } else {
    logger.info("ℹ️  Socket.io running without Redis (single instance mode)");
  }

  // Authentication middleware
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error("Authentication token required"));
      }

      const payload = verifyAccessToken(token);
      socket.userId = payload.userId;
      socket.userRole = payload.role;

      logger.info("Socket authenticated", {
        socketId: socket.id,
        userId: socket.userId,
        role: socket.userRole,
      });

      next();
    } catch (error) {
      logger.error("Socket authentication failed", error);
      next(new Error("Invalid authentication token"));
    }
  });

  // Connection handling
  io.on("connection", (socket: AuthenticatedSocket) => {
    logger.info("Client connected", {
      socketId: socket.id,
      userId: socket.userId,
    });

    // Join user's personal room
    if (socket.userId) {
      socket.join(`user:${socket.userId}`);
      
      // Join role-based room
      if (socket.userRole) {
        socket.join(`role:${socket.userRole.toLowerCase()}`);
      }

      // Emit online status
      io.emit("user:online", {
        userId: socket.userId,
        timestamp: new Date().toISOString(),
      });
    }

    // Handle typing indicators (for chat)
    socket.on("chat:typing", (data) => {
      socket.broadcast.emit("chat:user-typing", {
        userId: socket.userId,
        ...data,
      });
    });

    // Handle notification acknowledgment
    socket.on("notification:read", async (notificationId: string) => {
      logger.info("Notification marked as read", {
        userId: socket.userId,
        notificationId,
      });
      // TODO: Update notification status in database
    });

    // Handle presence updates
    socket.on("presence:update", (status: "online" | "away" | "busy") => {
      io.emit("presence:changed", {
        userId: socket.userId,
        status,
        timestamp: new Date().toISOString(),
      });
    });

    // Disconnect handling
    socket.on("disconnect", (reason) => {
      logger.info("Client disconnected", {
        socketId: socket.id,
        userId: socket.userId,
        reason,
      });

      if (socket.userId) {
        io.emit("user:offline", {
          userId: socket.userId,
          timestamp: new Date().toISOString(),
        });
      }
    });
  });

  logger.info("✅ Socket.io server initialized");
  return io;
};

// Emit functions for use throughout the application
export const emitToUser = (userId: string, event: string, data: any) => {
  if (!io) {
    logger.warn("Socket.io not initialized");
    return;
  }
  io.to(`user:${userId}`).emit(event, data);
  logger.info("Event emitted to user", { userId, event });
};

export const emitToRole = (role: string, event: string, data: any) => {
  if (!io) {
    logger.warn("Socket.io not initialized");
    return;
  }
  io.to(`role:${role.toLowerCase()}`).emit(event, data);
  logger.info("Event emitted to role", { role, event });
};

export const emitToAll = (event: string, data: any) => {
  if (!io) {
    logger.warn("Socket.io not initialized");
    return;
  }
  io.emit(event, data);
  logger.info("Event emitted to all", { event });
};

export const getIO = () => io;
