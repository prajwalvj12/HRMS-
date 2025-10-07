import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Validation Schema
const CreateLeaveSchema = z.object({
  type: z.enum(["SICK", "CASUAL", "EARNED", "MATERNITY", "PATERNITY", "UNPAID", "COMPENSATORY"]),
  startDate: z.string().transform((val) => new Date(val)),
  endDate: z.string().transform((val) => new Date(val)),
  days: z.number().positive(),
  reason: z.string().min(10),
});

// Apply for leave
router.post("/", async (req, res, next) => {
  try {
    const data = CreateLeaveSchema.parse(req.body);
    const userId = req.user!.userId;

    // Check for overlapping leaves
    const overlapping = await prisma.leave.findFirst({
      where: {
        userId,
        status: { in: ["PENDING", "APPROVED"] },
        OR: [
          {
            startDate: { lte: data.endDate },
            endDate: { gte: data.startDate },
          },
        ],
      },
    });

    if (overlapping) {
      throw new AppError(400, "You already have a leave request for this period");
    }

    const leave = await prisma.leave.create({
      data: {
        userId,
        type: data.type,
        startDate: data.startDate,
        endDate: data.endDate,
        days: data.days,
        reason: data.reason,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            employeeId: true,
          },
        },
      },
    });

    // TODO: Send notification to manager

    res.status(201).json({
      message: "Leave application submitted successfully",
      leave,
    });
  } catch (error) {
    next(error);
  }
});

// Get user's leaves
router.get("/my-leaves", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { status } = req.query;

    const where: any = { userId };
    if (status) where.status = status;

    const leaves = await prisma.leave.findMany({
      where,
      orderBy: { appliedAt: "desc" },
    });

    res.json({ leaves });
  } catch (error) {
    next(error);
  }
});

// Get pending approvals (for managers/HR)
router.get("/pending-approvals", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    // HR and ADMIN see all pending leaves
    // MANAGER only sees their team's leaves
    const whereClause: any = { status: "PENDING" };

    if (userRole === "MANAGER") {
      // Get leaves only from direct reports (subordinates)
      whereClause.user = {
        reportingManagerId: userId,
      };
    }

    const leaves = await prisma.leave.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
            employeeId: true,
            department: true,
          },
        },
      },
      orderBy: { appliedAt: "asc" },
    });

    res.json({ success: true, data: leaves });
  } catch (error) {
    next(error);
  }
});

// Approve/Reject leave (managers/HR only)
router.patch("/:id/status", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, rejectionReason } = req.body;

    if (!["APPROVED", "REJECTED"].includes(status)) {
      throw new AppError(400, "Invalid status");
    }

    if (status === "REJECTED" && !rejectionReason) {
      throw new AppError(400, "Rejection reason is required");
    }

    const leave = await prisma.leave.findUnique({
      where: { id },
      include: { user: true },
    });

    if (!leave) {
      throw new AppError(404, "Leave not found");
    }

    if (leave.status !== "PENDING") {
      throw new AppError(400, "Leave has already been processed");
    }

    const updatedLeave = await prisma.leave.update({
      where: { id },
      data: {
        status,
        approvedBy: req.user!.userId,
        approvedAt: new Date(),
        rejectionReason: status === "REJECTED" ? rejectionReason : undefined,
      },
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    // TODO: Send notification to employee

    res.json({
      message: `Leave ${status.toLowerCase()} successfully`,
      leave: updatedLeave,
    });
  } catch (error) {
    next(error);
  }
});

export default router;

