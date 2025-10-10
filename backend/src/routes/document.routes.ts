import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";
import multer from "multer";
import path from "path";
import fs from "fs";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Configure multer for file uploads
const uploadDir = path.join(__dirname, "../../uploads/documents");

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}-${file.originalname}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      "application/pdf",
      "image/jpeg",
      "image/jpg",
      "image/png",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error("Invalid file type. Only PDF, JPG, PNG, DOC, and DOCX are allowed."));
    }
  },
});

// Zod schemas for validation
const uploadDocumentSchema = z.object({
  type: z.enum([
    "RESUME",
    "ID_PROOF",
    "ADDRESS_PROOF",
    "EDUCATION",
    "EXPERIENCE",
    "CONTRACT",
    "POLICY",
    "OTHER",
  ]),
  name: z.string().min(1, "Document name is required"),
});

// --- Employee Routes ---

// POST /api/documents/upload: Upload a new document
router.post("/upload", upload.single("file"), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const file = req.file;

    if (!file) {
      throw new AppError(400, "No file uploaded");
    }

    const { type, name } = uploadDocumentSchema.parse(req.body);

    // Create document record
    const document = await prisma.document.create({
      data: {
        userId,
        type,
        name,
        fileUrl: `/uploads/documents/${file.filename}`,
        fileSize: file.size,
        mimeType: file.mimetype,
      },
    });

    res.status(201).json({
      success: true,
      data: document,
      message: "Document uploaded successfully",
    });
  } catch (error) {
    // Clean up uploaded file if database operation fails
    if (req.file) {
      fs.unlinkSync(req.file.path);
    }
    next(error);
  }
});

// GET /api/documents/my-documents: Get user's documents
router.get("/my-documents", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { type } = req.query;

    const where: any = { userId };
    if (type) {
      where.type = type;
    }

    const documents = await prisma.document.findMany({
      where,
      orderBy: { uploadedAt: "desc" },
    });

    res.json({ success: true, data: documents });
  } catch (error) {
    next(error);
  }
});

// GET /api/documents/:id: Get document by ID
router.get("/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            firstName: true,
            lastName: true,
            employeeId: true,
            reportingManagerId: true,
          },
        },
      },
    });

    if (!document) {
      throw new AppError(404, "Document not found");
    }

    // Check authorization
    const isOwner = document.userId === userId;
    const isManager = document.user.reportingManagerId === userId;
    const isHROrAdmin = ["HR", "ADMIN"].includes(userRole);

    if (!isOwner && !isManager && !isHROrAdmin) {
      throw new AppError(403, "You are not authorized to view this document");
    }

    res.json({ success: true, data: document });
  } catch (error) {
    next(error);
  }
});

// GET /api/documents/:id/download: Download document
router.get("/:id/download", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            reportingManagerId: true,
          },
        },
      },
    });

    if (!document) {
      throw new AppError(404, "Document not found");
    }

    // Check authorization
    const isOwner = document.userId === userId;
    const isManager = document.user.reportingManagerId === userId;
    const isHROrAdmin = ["HR", "ADMIN"].includes(userRole);

    if (!isOwner && !isManager && !isHROrAdmin) {
      throw new AppError(403, "You are not authorized to download this document");
    }

    const filePath = path.join(__dirname, "../..", document.fileUrl);

    if (!fs.existsSync(filePath)) {
      throw new AppError(404, "File not found on server");
    }

    res.download(filePath, document.name);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/documents/:id: Delete document
router.delete("/:id", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;
    const { id } = req.params;

    const document = await prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new AppError(404, "Document not found");
    }

    // Only owner or HR/Admin can delete
    if (document.userId !== userId && !["HR", "ADMIN"].includes(userRole)) {
      throw new AppError(403, "You are not authorized to delete this document");
    }

    // Delete file from filesystem
    const filePath = path.join(__dirname, "../..", document.fileUrl);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    // Delete from database
    await prisma.document.delete({
      where: { id },
    });

    res.json({ success: true, message: "Document deleted successfully" });
  } catch (error) {
    next(error);
  }
});

// --- Manager/HR Routes ---

// GET /api/documents/team/:userId: Get documents for a team member (Manager/HR only)
router.get(
  "/team/:userId",
  authorize("MANAGER", "HR", "ADMIN"),
  async (req, res, next) => {
    try {
      const managerId = req.user!.userId;
      const userRole = req.user!.role;
      const { userId } = req.params;
      const { type } = req.query;

      // Verify manager relationship or HR/Admin
      if (userRole === "MANAGER") {
        const employee = await prisma.user.findUnique({
          where: { id: userId },
          select: { reportingManagerId: true },
        });

        if (!employee || employee.reportingManagerId !== managerId) {
          throw new AppError(403, "You can only view documents of your direct reports");
        }
      }

      const where: any = { userId };
      if (type) {
        where.type = type;
      }

      const documents = await prisma.document.findMany({
        where,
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
        orderBy: { uploadedAt: "desc" },
      });

      res.json({ success: true, data: documents });
    } catch (error) {
      next(error);
    }
  }
);

// GET /api/documents/all: Get all documents (HR/Admin only)
router.get("/", authorize("HR", "ADMIN"), async (req, res, next) => {
  try {
    const { type, userId, limit = "50" } = req.query;

    const where: any = {};
    if (type) where.type = type;
    if (userId) where.userId = userId;

    const documents = await prisma.document.findMany({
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
      orderBy: { uploadedAt: "desc" },
      take: parseInt(limit as string),
    });

    res.json({ success: true, data: documents });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/documents/:id/verify: Verify a document (HR/Admin only)
router.patch(
  "/:id/verify",
  authorize("HR", "ADMIN"),
  async (req, res, next) => {
    try {
      const { id } = req.params;
      const verifiedBy = req.user!.userId;

      const document = await prisma.document.update({
        where: { id },
        data: {
          isVerified: true,
          verifiedBy,
          verifiedAt: new Date(),
        },
      });

      res.json({
        success: true,
        data: document,
        message: "Document verified successfully",
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;

