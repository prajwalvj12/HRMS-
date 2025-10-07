import { Router } from "express";
import { z } from "zod";
import bcrypt from "bcryptjs";
import prisma from "../config/database";
import { logger } from "../config/logger";
import { AppError } from "../middleware/errorHandler";
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from "../utils/jwt";

const router = Router();

// Validation Schemas
const SignUpSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
  firstName: z.string().min(1),
  lastName: z.string().min(1),
  role: z.enum(["EMPLOYEE", "HR", "MANAGER", "ADMIN"]).default("EMPLOYEE"),
  employeeId: z.string().min(1),
  department: z.string().optional(),
  designation: z.string().optional(),
  reportingManagerId: z.string().optional(),
});

const SignInSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

const RefreshTokenSchema = z.object({
  refreshToken: z.string(),
});

// Sign Up
router.post("/signup", async (req, res, next) => {
  try {
    const data = SignUpSchema.parse(req.body);

    // Check if user exists
    const existingUser = await prisma.user.findFirst({
      where: {
        OR: [{ email: data.email }, { employeeId: data.employeeId }],
      },
    });

    if (existingUser) {
      throw new AppError(400, "User already exists with this email or employee ID");
    }

    // Hash password
    const passwordHash = await bcrypt.hash(data.password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email: data.email,
        passwordHash,
        firstName: data.firstName,
        lastName: data.lastName,
        role: data.role,
        employeeId: data.employeeId,
        department: data.department,
        designation: data.designation,
        reportingManagerId: data.reportingManagerId,
        permissions: JSON.stringify({
          view_salary: data.role === "HR" || data.role === "ADMIN",
          pii_access: data.role === "HR" || data.role === "ADMIN",
        }),
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        employeeId: true,
        department: true,
        designation: true,
      },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: {
        view_salary: user.role === "HR" || user.role === "ADMIN",
        pii_access: user.role === "HR" || user.role === "ADMIN",
      },
    });

    const refreshToken = generateRefreshToken(user.id);

    logger.info({ userId: user.id, email: user.email }, "User signed up");

    res.status(201).json({
      message: "User created successfully",
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
});

// Sign In
router.post("/signin", async (req, res, next) => {
  try {
    const data = SignInSchema.parse(req.body);

    // Find user
    const user = await prisma.user.findUnique({
      where: { email: data.email },
      select: {
        id: true,
        email: true,
        passwordHash: true,
        firstName: true,
        lastName: true,
        role: true,
        employeeId: true,
        department: true,
        status: true,
        permissions: true,
      },
    });

    if (!user) {
      throw new AppError(401, "Invalid credentials");
    }

    // Check if user is active
    if (user.status !== "ACTIVE") {
      throw new AppError(403, "Account is not active");
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(data.password, user.passwordHash);

    if (!isPasswordValid) {
      throw new AppError(401, "Invalid credentials");
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions ? JSON.parse(user.permissions) : undefined,
    });

    const refreshToken = generateRefreshToken(user.id);

    // Create audit log
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: "USER_LOGIN",
        resource: "auth",
        ipAddress: req.ip,
        userAgent: req.headers["user-agent"],
      },
    });

    logger.info({ userId: user.id, email: user.email }, "User signed in");

    res.json({
      message: "Signed in successfully",
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        employeeId: user.employeeId,
        department: user.department,
      },
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
});

// Refresh Token
router.post("/refresh", async (req, res, next) => {
  try {
    const data = RefreshTokenSchema.parse(req.body);

    // Verify refresh token
    const { userId } = verifyRefreshToken(data.refreshToken);

    // Find user
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        permissions: true,
      },
    });

    if (!user || user.status !== "ACTIVE") {
      throw new AppError(401, "Invalid refresh token");
    }

    // Generate new tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      role: user.role,
      permissions: user.permissions ? JSON.parse(user.permissions) : undefined,
    });

    const refreshToken = generateRefreshToken(user.id);

    res.json({
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
});

// Get Current User
router.get("/me", async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      throw new AppError(401, "Not authenticated");
    }

    // This would normally use the authenticate middleware
    // but for simplicity, we'll decode the token here
    const token = authHeader.substring(7);
    const jwt = require("jsonwebtoken");
    const decoded = jwt.verify(token, process.env.JWT_SECRET || "your-secret-key") as any;

    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        employeeId: true,
        department: true,
        designation: true,
        phoneNumber: true,
        dateOfBirth: true,
        gender: true,
        profilePicture: true,
        dateOfJoining: true,
        status: true,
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

// Get available managers for signup (public endpoint)
router.get("/managers", async (req, res, next) => {
  try {
    const managers = await prisma.user.findMany({
      where: {
        role: { in: ["MANAGER", "HR", "ADMIN"] },
        status: "ACTIVE",
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        employeeId: true,
        department: true,
        designation: true,
      },
      orderBy: { firstName: "asc" },
    });

    res.json({ managers });
  } catch (error) {
    next(error);
  }
});

export default router;

