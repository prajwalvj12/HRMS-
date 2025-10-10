import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";

const router = Router();

// All routes require authentication
router.use(authenticate);

// --- Employee Routes ---

// GET /api/payroll/my-payslips: Get user's payslips
router.get("/my-payslips", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { year, limit = "12" } = req.query;

    const where: any = { userId };
    if (year) {
      where.year = parseInt(year as string);
    }

    const payslips = await prisma.payroll.findMany({
      where,
      orderBy: [{ year: "desc" }, { month: "desc" }],
      take: parseInt(limit as string),
    });

    res.json({ success: true, data: payslips });
  } catch (error) {
    next(error);
  }
});

// GET /api/payroll/my-payslips/:id: Get specific payslip details
router.get("/my-payslips/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { id } = req.params;

    const payslip = await prisma.payroll.findUnique({
      where: { id },
    });

    if (!payslip) {
      throw new AppError(404, "Payslip not found");
    }

    if (payslip.userId !== userId) {
      throw new AppError(403, "You can only view your own payslips");
    }

    res.json({ success: true, data: payslip });
  } catch (error) {
    next(error);
  }
});

// GET /api/payroll/summary: Get payroll summary for the user
router.get("/summary", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const currentYear = new Date().getFullYear();

    // Get payslips for current year
    const payslips = await prisma.payroll.findMany({
      where: {
        userId,
        year: currentYear,
      },
      orderBy: { month: "desc" },
    });

    // Calculate summary
    const totalGross = payslips.reduce((sum, p) => sum + p.grossSalary, 0);
    const totalNet = payslips.reduce((sum, p) => sum + p.netSalary, 0);
    const totalDeductions = payslips.reduce((sum, p) => {
      const deductions = typeof p.deductions === "string" ? JSON.parse(p.deductions) : p.deductions;
      return sum + Object.values(deductions).reduce((a: any, b: any) => a + b, 0);
    }, 0);

    const summary = {
      year: currentYear,
      monthsProcessed: payslips.length,
      totalGrossSalary: totalGross,
      totalNetSalary: totalNet,
      totalDeductions,
      averageNetSalary: payslips.length > 0 ? totalNet / payslips.length : 0,
      latestPayslip: payslips[0] || null,
    };

    res.json({ success: true, data: summary });
  } catch (error) {
    next(error);
  }
});

// --- HR/Admin Routes ---

// GET /api/payroll/all: Get all payslips (HR/Admin only)
router.get("/all", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { month, year, userId, status, limit = "50" } = req.query;

    const where: any = {};
    if (month) where.month = parseInt(month as string);
    if (year) where.year = parseInt(year as string);
    if (userId) where.userId = userId;
    if (status) where.status = status;

    const payslips = await prisma.payroll.findMany({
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
      orderBy: [{ year: "desc" }, { month: "desc" }],
      take: parseInt(limit as string),
    });

    res.json({ success: true, data: payslips });
  } catch (error) {
    next(error);
  }
});

// GET /api/payroll/user/:userId: Get payslips for a specific user (Manager/HR/Admin)
router.get(
  "/user/:userId",
  authorize("MANAGER", "HR", "ADMIN"),
  async (req, res, next) => {
    try {
      const managerId = req.user!.userId;
      const userRole = req.user!.role;
      const { userId } = req.params;
      const { year } = req.query;

      // Verify manager relationship or HR/Admin
      if (userRole === "MANAGER") {
        const employee = await prisma.user.findUnique({
          where: { id: userId },
          select: { reportingManagerId: true },
        });

        if (!employee || employee.reportingManagerId !== managerId) {
          throw new AppError(403, "You can only view payslips of your direct reports");
        }
      }

      const where: any = { userId };
      if (year) {
        where.year = parseInt(year as string);
      }

      const payslips = await prisma.payroll.findMany({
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
        orderBy: [{ year: "desc" }, { month: "desc" }],
      });

      res.json({ success: true, data: payslips });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

