import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Zod schemas for validation
const enrollCourseSchema = z.object({
  courseName: z.string().min(1, "Course name is required"),
  courseProvider: z.string().optional(),
  courseUrl: z.string().url().optional(),
  startDate: z.string().datetime().optional(),
  targetCompletionDate: z.string().datetime().optional(),
});

const updateProgressSchema = z.object({
  progress: z.number().min(0).max(100),
  status: z.enum(["NOT_STARTED", "IN_PROGRESS", "COMPLETED", "EXPIRED"]).optional(),
});

// --- Employee Routes ---

// POST /api/learning/enroll: Enroll in a course
router.post("/enroll", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const data = enrollCourseSchema.parse(req.body);

    const enrollment = await prisma.learning.create({
      data: {
        userId,
        ...data,
        startDate: data.startDate ? new Date(data.startDate) : new Date(),
        targetCompletionDate: data.targetCompletionDate
          ? new Date(data.targetCompletionDate)
          : null,
        progress: 0,
        status: "NOT_STARTED",
      },
    });

    res.status(201).json({
      success: true,
      data: enrollment,
      message: "Successfully enrolled in course",
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/learning/my-courses: Get user's enrolled courses
router.get("/my-courses", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { status } = req.query;

    const where: any = { userId };
    if (status) {
      where.status = status;
    }

    const courses = await prisma.learning.findMany({
      where,
      orderBy: { startDate: "desc" },
    });

    // Calculate statistics
    const stats = {
      total: courses.length,
      notStarted: courses.filter((c) => c.status === "NOT_STARTED").length,
      inProgress: courses.filter((c) => c.status === "IN_PROGRESS").length,
      completed: courses.filter((c) => c.status === "COMPLETED").length,
      expired: courses.filter((c) => c.status === "EXPIRED").length,
      averageProgress:
        courses.length > 0
          ? courses.reduce((sum, c) => sum + (c.progress || 0), 0) / courses.length
          : 0,
    };

    res.json({ success: true, data: courses, stats });
  } catch (error) {
    next(error);
  }
});

// GET /api/learning/my-courses/:id: Get specific course details
router.get("/my-courses/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const course = await prisma.learning.findUnique({
      where: { id },
    });

    if (!course) {
      throw new AppError(404, "Course not found");
    }

    if (course.userId !== userId) {
      throw new AppError(403, "You can only view your own courses");
    }

    res.json({ success: true, data: course });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/learning/my-courses/:id: Update course progress
router.patch("/my-courses/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;
    const { progress, status } = updateProgressSchema.parse(req.body);

    const existingCourse = await prisma.learning.findUnique({
      where: { id },
    });

    if (!existingCourse) {
      throw new AppError(404, "Course not found");
    }

    if (existingCourse.userId !== userId) {
      throw new AppError(403, "You can only update your own courses");
    }

    const updateData: any = { progress };

    // Auto-update status based on progress
    if (progress === 0 && !status) {
      updateData.status = "NOT_STARTED";
    } else if (progress > 0 && progress < 100 && !status) {
      updateData.status = "IN_PROGRESS";
    } else if (progress === 100 && !status) {
      updateData.status = "COMPLETED";
      updateData.completionDate = new Date();
    }

    if (status) {
      updateData.status = status;
      if (status === "COMPLETED" && !existingCourse.completionDate) {
        updateData.completionDate = new Date();
      }
    }

    const updatedCourse = await prisma.learning.update({
      where: { id },
      data: updateData,
    });

    res.json({
      success: true,
      data: updatedCourse,
      message: "Course progress updated successfully",
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/learning/my-courses/:id: Unenroll from a course
router.delete("/my-courses/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const course = await prisma.learning.findUnique({
      where: { id },
    });

    if (!course) {
      throw new AppError(404, "Course not found");
    }

    if (course.userId !== userId) {
      throw new AppError(403, "You can only unenroll from your own courses");
    }

    await prisma.learning.delete({
      where: { id },
    });

    res.json({ success: true, message: "Successfully unenrolled from course" });
  } catch (error) {
    next(error);
  }
});

// --- Manager/HR Routes ---

// GET /api/learning/team/:userId: Get courses for a team member (Manager/HR/Admin)
router.get(
  "/team/:userId",
  authorize("MANAGER", "HR", "ADMIN"),
  async (req, res, next) => {
    try {
      const managerId = req.user!.userId;
      const userRole = req.user!.role;
      const { userId } = req.params;

      // Verify manager relationship or HR/Admin
      if (userRole === "MANAGER") {
        const employee = await prisma.user.findUnique({
          where: { id: userId },
          select: { reportingManagerId: true },
        });

        if (!employee || employee.reportingManagerId !== managerId) {
          throw new AppError(403, "You can only view courses of your direct reports");
        }
      }

      const courses = await prisma.learning.findMany({
        where: { userId },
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
        orderBy: { startDate: "desc" },
      });

      res.json({ success: true, data: courses });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/learning/team-summary: Get team learning summary (Manager only)
router.get(
  "/team-summary",
  authorize("MANAGER", "HR", "ADMIN"),
  async (req, res, next) => {
    try {
      const managerId = req.user!.userId;
      const userRole = req.user!.role;

      // Get team members
      let teamMemberIds: string[] = [];

      if (userRole === "MANAGER") {
        const teamMembers = await prisma.user.findMany({
          where: { reportingManagerId: managerId },
          select: { id: true },
        });
        teamMemberIds = teamMembers.map((m) => m.id);
      } else {
        // HR/Admin can see all
        const allUsers = await prisma.user.findMany({
          where: { role: { in: ["EMPLOYEE", "MANAGER"] } },
          select: { id: true },
        });
        teamMemberIds = allUsers.map((u) => u.id);
      }

      // Get all courses for team members
      const courses = await prisma.learning.findMany({
        where: {
          userId: { in: teamMemberIds },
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

      // Calculate summary
      const summary = {
        totalCourses: courses.length,
        notStarted: courses.filter((c) => c.status === "NOT_STARTED").length,
        inProgress: courses.filter((c) => c.status === "IN_PROGRESS").length,
        completed: courses.filter((c) => c.status === "COMPLETED").length,
        expired: courses.filter((c) => c.status === "EXPIRED").length,
        averageProgress:
          courses.length > 0
            ? courses.reduce((sum, c) => sum + (c.progress || 0), 0) / courses.length
            : 0,
        topLearners: courses
          .reduce((acc: any[], course) => {
            const existingUser = acc.find((u) => u.userId === course.userId);
            if (existingUser) {
              existingUser.coursesCompleted += course.status === "COMPLETED" ? 1 : 0;
              existingUser.totalCourses += 1;
            } else {
              acc.push({
                userId: course.userId,
                user: course.user,
                coursesCompleted: course.status === "COMPLETED" ? 1 : 0,
                totalCourses: 1,
              });
            }
            return acc;
          }, [])
          .sort((a, b) => b.coursesCompleted - a.coursesCompleted)
          .slice(0, 5),
      };

      res.json({ success: true, data: summary });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/learning/all: Get all learning records (HR/Admin only)
router.get("/all", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { status, limit = "50" } = req.query;

    const where: any = {};
    if (status) where.status = status;

    const courses = await prisma.learning.findMany({
      where,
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
      },
      orderBy: { startDate: "desc" },
      take: parseInt(limit as string),
    });

    res.json({ success: true, data: courses });
  } catch (error) {
    next(error);
  }
});

export default router;

