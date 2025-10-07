import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { logger } from "../config/logger";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key";

// JWT Payload Schema
const JWTPayloadSchema = z.object({
  userId: z.string(),
  email: z.string().email(),
  role: z.enum(["EMPLOYEE", "HR", "MANAGER", "ADMIN"]),
  permissions: z.object({
    dept_scope: z.string().optional(),
    view_salary: z.boolean().optional(),
    pii_access: z.boolean().optional(),
  }).optional(),
});

export type JWTPayload = z.infer<typeof JWTPayloadSchema>;

// Extend Express Request to include user
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

// Authentication Middleware
export const authenticate = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      res.status(401).json({ error: "No token provided" });
      return;
    }

    const token = authHeader.substring(7);

    try {
      const decoded = jwt.verify(token, JWT_SECRET) as any;
      const validatedPayload = JWTPayloadSchema.parse(decoded);
      req.user = validatedPayload;
      next();
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        res.status(401).json({ error: "Token expired" });
      } else if (error instanceof jwt.JsonWebTokenError) {
        res.status(401).json({ error: "Invalid token" });
      } else {
        res.status(401).json({ error: "Authentication failed" });
      }
      return;
    }
  } catch (error) {
    logger.error(error, "Authentication error");
    res.status(500).json({ error: "Internal server error" });
    return;
  }
};

// Role-based Authorization Middleware
export const authorize = (...roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    if (!roles.includes(req.user.role)) {
      res.status(403).json({ error: "Insufficient permissions" });
      return;
    }

    next();
  };
};

// Permission-based Authorization
export const requirePermission = (permission: string) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: "Not authenticated" });
      return;
    }

    const hasPermission = req.user.permissions?.[permission as keyof typeof req.user.permissions];

    if (!hasPermission) {
      res.status(403).json({ error: `Permission '${permission}' required` });
      return;
    }

    next();
  };
};

