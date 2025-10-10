import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Get all users (HR/ADMIN only)
router.get("/", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { page = "1", limit = "10", department, role, status } = req.query;

    const where: any = {};
    if (department) where.department = department;
    if (role) where.role = role;
    if (status) where.status = status;

    const skip = (parseInt(page as string) - 1) * parseInt(limit as string);
    const take = parseInt(limit as string);

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        skip,
        take,
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
          employeeId: true,
          role: true,
          department: true,
          designation: true,
          status: true,
          dateOfJoining: true,
          phoneNumber: true,
        },
        orderBy: { createdAt: "desc" },
      }),
      prisma.user.count({ where }),
    ]);

    res.json({
      users,
      pagination: {
        total,
        page: parseInt(page as string),
        limit: parseInt(limit as string),
        totalPages: Math.ceil(total / parseInt(limit as string)),
      },
    });
  } catch (error) {
    next(error);
  }
});

// Get manager's team members
router.get("/team/members", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;

    // Only managers can access this endpoint
    if (userRole !== "MANAGER") {
      throw new AppError(403, "Only managers can view team members");
    }

    const teamMembers = await prisma.user.findMany({
      where: {
        reportingManagerId: userId,
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        status: true,
        phoneNumber: true,
        dateOfJoining: true,
        profilePicture: true,
      },
      orderBy: { firstName: "asc" },
    });

    res.json({ teamMembers });
  } catch (error) {
    next(error);
  }
});

// Get user by ID
router.get("/:id", async (req, res, next) => {
  try {
    const { id } = req.params;

    // Users can only view their own profile unless they're HR/ADMIN
    if (
      req.user?.userId !== id &&
      !["HR", "ADMIN"].includes(req.user?.role || "")
    ) {
      throw new AppError(403, "Unauthorized to view this profile");
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        status: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        profilePicture: true,
        dateOfJoining: true,
        createdAt: true,
        reportingManager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    if (!user) {
      throw new AppError(404, "User not found");
    }

    res.json({ user });
  } catch (error) {
    next(error);
  }
});

// Update user (HR/ADMIN only)
router.patch("/:id", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      role,
      status,
      department,
      designation,
      reportingManagerId,
      firstName,
      lastName,
      phoneNumber,
      dateOfJoining,
    } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      throw new AppError(404, "User not found");
    }

    // Prevent users from modifying their own role or status
    if (req.user?.userId === id && (role || status)) {
      throw new AppError(403, "Cannot modify your own role or status");
    }

    // Only ADMIN can change someone to ADMIN role
    if (role === "ADMIN" && req.user?.role !== "ADMIN") {
      throw new AppError(403, "Only ADMIN can assign ADMIN role");
    }

    // Validate reporting manager if provided
    if (reportingManagerId) {
      const manager = await prisma.user.findUnique({
        where: { id: reportingManagerId },
      });
      if (!manager) {
        throw new AppError(404, "Reporting manager not found");
      }
      if (manager.role !== "MANAGER") {
        throw new AppError(400, "Reporting manager must have MANAGER role");
      }
      // Prevent circular reporting
      if (reportingManagerId === id) {
        throw new AppError(400, "User cannot report to themselves");
      }
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id },
      data: {
        ...(role && { role }),
        ...(status && { status }),
        ...(department && { department }),
        ...(designation && { designation }),
        ...(reportingManagerId !== undefined && { reportingManagerId }),
        ...(firstName && { firstName }),
        ...(lastName && { lastName }),
        ...(phoneNumber && { phoneNumber }),
        ...(dateOfJoining && { dateOfJoining: new Date(dateOfJoining) }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        role: true,
        department: true,
        designation: true,
        status: true,
        phoneNumber: true,
        dateOfJoining: true,
        reportingManager: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            email: true,
          },
        },
      },
    });

    res.json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
});

// Delete user (soft delete - set status to INACTIVE) (HR/ADMIN only)
router.delete("/:id", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({ where: { id } });
    if (!existingUser) {
      throw new AppError(404, "User not found");
    }

    // Prevent users from deleting themselves
    if (req.user?.userId === id) {
      throw new AppError(403, "Cannot delete your own account");
    }

    // Soft delete by setting status to INACTIVE
    const updatedUser = await prisma.user.update({
      where: { id },
      data: { status: "INACTIVE" },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        status: true,
      },
    });

    res.json({
      message: "User deactivated successfully",
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
});

// Get all managers (for reassignment dropdown)
router.get("/managers/list", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const managers = await prisma.user.findMany({
      where: {
        role: "MANAGER",
        status: "ACTIVE",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        employeeId: true,
        department: true,
      },
      orderBy: { firstName: "asc" },
    });

    res.json({ managers });
  } catch (error) {
    next(error);
  }
});

export default router;

