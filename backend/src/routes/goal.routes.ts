import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";
import { logger } from "../config/logger";

const router = Router();

// All routes require authentication
router.use(authenticate);

// ============ Validation Schemas ============

const CreateGoalSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  userId: z.string().uuid("Invalid user ID"),
});

const UpdateGoalSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().optional(),
  dueDate: z.string().optional(),
});

const UpdateGoalStatusSchema = z.object({
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED"]),
});

// ============ MANAGER ROUTES ============

/**
 * POST /api/goals/manager
 * Create a new goal for a team member
 */
router.post("/manager", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const managerId = req.user!.userId;
    const data = CreateGoalSchema.parse(req.body);

    // Verify the employee is a direct report of the manager
    const employee = await prisma.user.findUnique({
      where: { id: data.userId },
      select: { reportingManagerId: true, firstName: true, lastName: true },
    });

    if (!employee) {
      throw new AppError(404, "Employee not found");
    }

    if (employee.reportingManagerId !== managerId && req.user!.role !== "HR" && req.user!.role !== "ADMIN") {
      throw new AppError(403, "You can only create goals for your direct reports");
    }

    // Create the goal
    const goal = await prisma.goal.create({
      data: {
        title: data.title,
        description: data.description,
        dueDate: data.dueDate ? new Date(data.dueDate) : null,
        userId: data.userId,
        managerId,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
    });

    logger.info("Goal created", {
      goalId: goal.id,
      managerId,
      employeeId: data.userId,
    });

    res.status(201).json({
      success: true,
      message: "Goal created successfully",
      goal,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * GET /api/goals/manager/team
 * Get all goals for the manager's entire team
 */
router.get("/manager/team", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const managerId = req.user!.userId;
    const userRole = req.user!.role;

    let whereClause: any = {};

    if (userRole === "MANAGER") {
      // Managers see only their team's goals
      whereClause.managerId = managerId;
    }
    // HR and ADMIN see all goals

    const goals = await prisma.goal.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
            department: true,
          },
        },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: [
        { status: "asc" },
        { dueDate: "asc" },
      ],
    });

    res.json({
      success: true,
      count: goals.length,
      goals,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/goals/manager/:goalId
 * Update a goal's details (title, description, dueDate)
 */
router.patch("/manager/:goalId", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const { goalId } = req.params;
    const managerId = req.user!.userId;
    const userRole = req.user!.role;
    const data = UpdateGoalSchema.parse(req.body);

    // Verify the goal exists and belongs to the manager
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      throw new AppError(404, "Goal not found");
    }

    if (goal.managerId !== managerId && userRole !== "HR" && userRole !== "ADMIN") {
      throw new AppError(403, "You can only update goals you created");
    }

    // Update the goal
    const updatedGoal = await prisma.goal.update({
      where: { id: goalId },
      data: {
        ...(data.title && { title: data.title }),
        ...(data.description !== undefined && { description: data.description }),
        ...(data.dueDate !== undefined && { dueDate: data.dueDate ? new Date(data.dueDate) : null }),
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
    });

    logger.info("Goal updated by manager", {
      goalId,
      managerId,
    });

    res.json({
      success: true,
      message: "Goal updated successfully",
      goal: updatedGoal,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * DELETE /api/goals/manager/:goalId
 * Delete a goal
 */
router.delete("/manager/:goalId", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const { goalId } = req.params;
    const managerId = req.user!.userId;
    const userRole = req.user!.role;

    // Verify the goal exists and belongs to the manager
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      throw new AppError(404, "Goal not found");
    }

    if (goal.managerId !== managerId && userRole !== "HR" && userRole !== "ADMIN") {
      throw new AppError(403, "You can only delete goals you created");
    }

    // Delete the goal
    await prisma.goal.delete({
      where: { id: goalId },
    });

    logger.info("Goal deleted", {
      goalId,
      managerId,
    });

    res.json({
      success: true,
      message: "Goal deleted successfully",
    });
  } catch (error) {
    next(error);
  }
});

// ============ EMPLOYEE ROUTES ============

/**
 * GET /api/goals/employee/my-goals
 * Get all goals assigned to the currently authenticated employee
 */
router.get("/employee/my-goals", async (req, res, next) => {
  try {
    const userId = req.user!.userId;

    const goals = await prisma.goal.findMany({
      where: { userId },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
      },
      orderBy: [
        { status: "asc" },
        { dueDate: "asc" },
      ],
    });

    res.json({
      success: true,
      count: goals.length,
      goals,
    });
  } catch (error) {
    next(error);
  }
});

/**
 * PATCH /api/goals/employee/:goalId/status
 * Update the status of a specific goal
 */
router.patch("/employee/:goalId/status", async (req, res, next) => {
  try {
    const { goalId } = req.params;
    const userId = req.user!.userId;
    const data = UpdateGoalStatusSchema.parse(req.body);

    // Verify the goal exists and is assigned to the employee
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
    });

    if (!goal) {
      throw new AppError(404, "Goal not found");
    }

    if (goal.userId !== userId) {
      throw new AppError(403, "You can only update your own goals");
    }

    // Update the goal status
    const updatedGoal = await prisma.goal.update({
      where: { id: goalId },
      data: {
        status: data.status,
      },
      include: {
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    logger.info("Goal status updated by employee", {
      goalId,
      userId,
      newStatus: data.status,
    });

    res.json({
      success: true,
      message: "Goal status updated successfully",
      goal: updatedGoal,
    });
  } catch (error) {
    next(error);
  }
});

// ============ SHARED ROUTES ============

/**
 * GET /api/goals/:goalId
 * Get a specific goal by ID
 */
router.get("/:goalId", async (req, res, next) => {
  try {
    const { goalId } = req.params;
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
          },
        },
        manager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    if (!goal) {
      throw new AppError(404, "Goal not found");
    }

    // Verify access rights
    if (
      goal.userId !== userId &&
      goal.managerId !== userId &&
      userRole !== "HR" &&
      userRole !== "ADMIN"
    ) {
      throw new AppError(403, "You don't have access to this goal");
    }

    res.json({
      success: true,
      goal,
    });
  } catch (error) {
    next(error);
  }
});

export default router;
