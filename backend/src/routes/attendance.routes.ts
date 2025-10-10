import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";
import { createNotification } from "./notification.routes";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Zod schemas for validation
const checkInSchema = z.object({
  location: z.enum(["OFFICE", "REMOTE", "FIELD"]).optional().default("OFFICE"),
});

const checkOutSchema = z.object({
  // No additional fields needed for checkout
});

// --- Employee Routes ---

// POST /api/attendance/check-in: Check in for the day
router.post("/check-in", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { location } = checkInSchema.parse(req.body);
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if already checked in today
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });
    
    if (existingAttendance && existingAttendance.checkIn) {
      throw new AppError(400, "You have already checked in today.");
    }
    
    const checkInTime = new Date();
    
    // Create or update attendance record
    const attendance = await prisma.attendance.upsert({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
      update: {
        checkIn: checkInTime,
        location,
        status: "PRESENT",
      },
      create: {
        userId,
        date: today,
        checkIn: checkInTime,
        location,
        status: "PRESENT",
      },
    });
    
    res.json({ 
      success: true, 
      data: attendance,
      message: `Checked in successfully at ${checkInTime.toLocaleTimeString()}` 
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/attendance/check-out: Check out for the day
router.post("/check-out", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Find today's attendance record
    const existingAttendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });
    
    if (!existingAttendance || !existingAttendance.checkIn) {
      throw new AppError(400, "You must check in before checking out.");
    }
    
    if (existingAttendance.checkOut) {
      throw new AppError(400, "You have already checked out today.");
    }
    
    const checkOutTime = new Date();
    
    // Calculate hours worked
    const hoursWorked = (checkOutTime.getTime() - existingAttendance.checkIn.getTime()) / (1000 * 60 * 60);
    
    // Update attendance record
    const attendance = await prisma.attendance.update({
      where: {
        id: existingAttendance.id,
      },
      data: {
        checkOut: checkOutTime,
        hoursWorked: Math.round(hoursWorked * 100) / 100, // Round to 2 decimal places
      },
    });
    
    res.json({ 
      success: true, 
      data: attendance,
      message: `Checked out successfully at ${checkOutTime.toLocaleTimeString()}. Hours worked: ${attendance.hoursWorked}` 
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance/today: Get today's attendance status
router.get("/today", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await prisma.attendance.findUnique({
      where: {
        userId_date: {
          userId,
          date: today,
        },
      },
    });
    
    res.json({ success: true, data: attendance });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance/my-attendance: Get user's attendance history
router.get("/my-attendance", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { month, year, limit = "30" } = req.query;
    
    const where: any = { userId };
    
    if (month && year) {
      const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
      const endDate = new Date(parseInt(year as string), parseInt(month as string), 0);
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }
    
    const attendance = await prisma.attendance.findMany({
      where,
      orderBy: { date: "desc" },
      take: parseInt(limit as string),
    });
    
    // Calculate statistics
    const stats = {
      totalDays: attendance.length,
      present: attendance.filter((a) => a.status === "PRESENT").length,
      absent: attendance.filter((a) => a.status === "ABSENT").length,
      halfDay: attendance.filter((a) => a.status === "HALF_DAY").length,
      leave: attendance.filter((a) => a.status === "LEAVE").length,
      totalHours: attendance.reduce((sum, a) => sum + (a.hoursWorked || 0), 0),
      avgHours: attendance.length > 0 
        ? attendance.reduce((sum, a) => sum + (a.hoursWorked || 0), 0) / attendance.filter(a => a.hoursWorked).length 
        : 0,
    };
    
    res.json({ success: true, data: attendance, stats });
  } catch (error) {
    next(error);
  }
});

// --- Manager Routes ---

// GET /api/attendance/team: Get team attendance (manager only)
router.get("/team", authorize("MANAGER", "ADMIN", "HR"), async (req, res, next) => {
  try {
    const managerId = req.user!.userId;
    const userRole = req.user!.role;
    const { date } = req.query;
    
    let targetDate = new Date();
    if (date) {
      targetDate = new Date(date as string);
    }
    targetDate.setHours(0, 0, 0, 0);
    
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
    
    // Get attendance for team members on the target date
    const attendance = await prisma.attendance.findMany({
      where: {
        userId: { in: teamMemberIds },
        date: targetDate,
      },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
            department: true,
            designation: true,
          },
        },
      },
      orderBy: { checkIn: "asc" },
    });
    
    // Get all team members who don't have attendance record for the day
    const presentUserIds = attendance.map((a) => a.userId);
    const absentUsers = await prisma.user.findMany({
      where: {
        id: { in: teamMemberIds.filter((id) => !presentUserIds.includes(id)) },
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        department: true,
        designation: true,
      },
    });
    
    res.json({ 
      success: true, 
      data: {
        date: targetDate,
        present: attendance,
        absent: absentUsers,
        stats: {
          total: teamMemberIds.length,
          present: attendance.length,
          absent: absentUsers.length,
        },
      },
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/attendance/team/report: Get team attendance report (manager only)
router.get("/team/report", authorize("MANAGER", "ADMIN", "HR"), async (req, res, next) => {
  try {
    const managerId = req.user!.userId;
    const userRole = req.user!.role;
    const { month, year } = req.query;
    
    if (!month || !year) {
      throw new AppError(400, "Month and year are required");
    }
    
    const startDate = new Date(parseInt(year as string), parseInt(month as string) - 1, 1);
    const endDate = new Date(parseInt(year as string), parseInt(month as string), 0);
    
    // Get team members
    let teamMemberIds: string[] = [];
    
    if (userRole === "MANAGER") {
      const teamMembers = await prisma.user.findMany({
        where: { reportingManagerId: managerId },
        select: { id: true, firstName: true, lastName: true, employeeId: true },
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
    
    // Get attendance for the month
    const attendance = await prisma.attendance.findMany({
      where: {
        userId: { in: teamMemberIds },
        date: {
          gte: startDate,
          lte: endDate,
        },
      },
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
      orderBy: [{ userId: "asc" }, { date: "asc" }],
    });
    
    // Group by user and calculate stats
    const userStats = teamMemberIds.map((userId) => {
      const userAttendance = attendance.filter((a) => a.userId === userId);
      const user = userAttendance[0]?.user || null;
      
      return {
        userId,
        user,
        totalDays: userAttendance.length,
        present: userAttendance.filter((a) => a.status === "PRESENT").length,
        absent: userAttendance.filter((a) => a.status === "ABSENT").length,
        halfDay: userAttendance.filter((a) => a.status === "HALF_DAY").length,
        leave: userAttendance.filter((a) => a.status === "LEAVE").length,
        totalHours: userAttendance.reduce((sum, a) => sum + (a.hoursWorked || 0), 0),
        avgHours: userAttendance.length > 0 
          ? userAttendance.reduce((sum, a) => sum + (a.hoursWorked || 0), 0) / userAttendance.filter(a => a.hoursWorked).length 
          : 0,
      };
    });
    
    res.json({ success: true, data: userStats });
  } catch (error) {
    next(error);
  }
});

export default router;

