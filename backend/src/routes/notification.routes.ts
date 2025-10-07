import { Router } from "express";
import { z } from "zod";
import { prisma } from "../config/database";
import { authenticate } from "../middleware/auth";
import { emitToUser } from "../socket";
import logger from "../config/logger";

const router = Router();

// Schema for notification creation
const createNotificationSchema = z.object({
  userId: z.string(),
  type: z.enum([
    "INFO",
    "SUCCESS",
    "WARNING",
    "ERROR",
    "LEAVE_REQUEST",
    "LEAVE_APPROVED",
    "LEAVE_REJECTED",
    "PERFORMANCE_REVIEW",
    "DOCUMENT_UPLOADED",
    "ANNOUNCEMENT",
  ]),
  title: z.string(),
  message: z.string(),
  actionUrl: z.string().optional(),
});

// Get all notifications for current user
router.get("/", authenticate, async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      where: {
        userId: req.user!.userId,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50, // Limit to last 50 notifications
    });

    res.json({
      success: true,
      data: notifications,
    });
  } catch (error) {
    logger.error("Error fetching notifications", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch notifications",
    });
  }
});

// Get unread notification count
router.get("/unread-count", authenticate, async (req, res) => {
  try {
    const count = await prisma.notification.count({
      where: {
        userId: req.user!.userId,
        isRead: false,
      },
    });

    res.json({
      success: true,
      data: { count },
    });
  } catch (error) {
    logger.error("Error fetching unread count", error);
    res.status(500).json({
      success: false,
      error: "Failed to fetch unread count",
    });
  }
});

// Mark notification as read
router.patch("/:id/read", authenticate, async (req, res) => {
  try {
    const notification = await prisma.notification.findFirst({
      where: {
        id: req.params.id,
        userId: req.user!.userId,
      },
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        error: "Notification not found",
      });
    }

    await prisma.notification.update({
      where: { id: req.params.id },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "Notification marked as read",
    });
  } catch (error) {
    logger.error("Error marking notification as read", error);
    res.status(500).json({
      success: false,
      error: "Failed to mark notification as read",
    });
  }
});

// Mark all notifications as read
router.patch("/mark-all-read", authenticate, async (req, res) => {
  try {
    await prisma.notification.updateMany({
      where: {
        userId: req.user!.userId,
        isRead: false,
      },
      data: { isRead: true },
    });

    res.json({
      success: true,
      message: "All notifications marked as read",
    });
  } catch (error) {
    logger.error("Error marking all notifications as read", error);
    res.status(500).json({
      success: false,
      error: "Failed to mark all notifications as read",
    });
  }
});

// Create notification (internal use or admin)
router.post("/", authenticate, async (req, res) => {
  try {
    const data = createNotificationSchema.parse(req.body);

    const notification = await prisma.notification.create({
      data: {
        ...data,
      },
    });

    // Emit real-time notification to user
    emitToUser(data.userId, "notification:new", notification);

    logger.info("Notification created", {
      notificationId: notification.id,
      userId: data.userId,
      type: data.type,
    });

    res.status(201).json({
      success: true,
      data: notification,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({
        success: false,
        error: "Invalid notification data",
        details: error.errors,
      });
    }

    logger.error("Error creating notification", error);
    res.status(500).json({
      success: false,
      error: "Failed to create notification",
    });
  }
});

// Helper function to create and emit notification
export const createNotification = async (data: {
  userId: string;
  type: string;
  title: string;
  message: string;
  actionUrl?: string;
}) => {
  try {
    const notification = await prisma.notification.create({
      data: data as any,
    });

    // Emit real-time notification
    emitToUser(data.userId, "notification:new", notification);

    return notification;
  } catch (error) {
    logger.error("Error creating notification", error);
    throw error;
  }
};

export default router;
