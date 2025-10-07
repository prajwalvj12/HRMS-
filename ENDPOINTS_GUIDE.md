# 🔌 API Endpoints Guide - Current Status & How to Add New Ones

## 📊 **Current Endpoint Count: 17 Active Endpoints**

---

## 📋 **All Current Endpoints**

### 🔐 **Authentication Routes** (`/api/auth`) - 5 endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/api/auth/signup` | Register new user | ❌ Public |
| POST | `/api/auth/signin` | User login | ❌ Public |
| POST | `/api/auth/refresh` | Refresh access token | ❌ Public |
| GET | `/api/auth/me` | Get current user profile | ✅ Yes |
| GET | `/api/auth/managers` | Get available managers | ❌ Public |

**File:** `src/routes/auth.routes.ts`

---

### 👥 **User Routes** (`/api/users`) - 3 endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| GET | `/api/users` | Get all users | ✅ Yes | HR, ADMIN |
| GET | `/api/users/team/members` | Get manager's team | ✅ Yes | MANAGER |
| GET | `/api/users/:id` | Get user by ID | ✅ Yes | Any |

**File:** `src/routes/user.routes.ts`

---

### 🏖️ **Leave Routes** (`/api/leaves`) - 4 endpoints

| Method | Endpoint | Description | Auth Required | Role Required |
|--------|----------|-------------|---------------|---------------|
| POST | `/api/leaves` | Apply for leave | ✅ Yes | Any |
| GET | `/api/leaves/my-leaves` | Get own leave history | ✅ Yes | Any |
| GET | `/api/leaves/pending-approvals` | Get pending approvals | ✅ Yes | MANAGER, HR, ADMIN |
| PATCH | `/api/leaves/:id/status` | Approve/reject leave | ✅ Yes | MANAGER, HR, ADMIN |

**File:** `src/routes/leave.routes.ts`

---

### 🔔 **Notification Routes** (`/api/notifications`) - 5 endpoints

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/api/notifications` | Get all notifications | ✅ Yes |
| GET | `/api/notifications/unread-count` | Get unread count | ✅ Yes |
| PATCH | `/api/notifications/:id/read` | Mark as read | ✅ Yes |
| PATCH | `/api/notifications/mark-all-read` | Mark all as read | ✅ Yes |
| POST | `/api/notifications` | Create notification | ✅ Yes |

**File:** `src/routes/notification.routes.ts`

---

## 📊 **Endpoint Summary**

```
Total Endpoints:        17
Public Endpoints:       3 (signup, signin, managers)
Protected Endpoints:    14 (require authentication)
Role-Restricted:        5 (require specific roles)

Breakdown by Route:
├── /api/auth         5 endpoints
├── /api/users        3 endpoints
├── /api/leaves       4 endpoints
└── /api/notifications 5 endpoints
```

---

## ➕ **How to Add New Endpoints**

### **Method 1: Add to Existing Route File** (Recommended for related endpoints)

**Example:** Add a new endpoint to `leave.routes.ts`

```typescript
// File: src/routes/leave.routes.ts

// Add this new endpoint
router.get("/balance", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    // Calculate leave balance
    const balance = await calculateLeaveBalance(userId);
    
    res.json({ balance });
  } catch (error) {
    next(error);
  }
});
```

**That's it!** The endpoint is automatically available at `/api/leaves/balance`

---

### **Method 2: Create New Route File** (For new feature modules)

**Example:** Add attendance tracking endpoints

#### **Step 1: Create the route file**

```typescript
// File: src/routes/attendance.routes.ts

import { Router } from "express";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";

const router = Router();

// All routes require authentication
router.use(authenticate);

// Check-in endpoint
router.post("/checkin", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const attendance = await prisma.attendance.create({
      data: {
        userId,
        checkIn: new Date(),
        status: "PRESENT"
      }
    });
    
    res.json({ success: true, attendance });
  } catch (error) {
    next(error);
  }
});

// Get attendance records
router.get("/my-attendance", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const records = await prisma.attendance.findMany({
      where: { userId },
      orderBy: { checkIn: "desc" },
      take: 30 // Last 30 days
    });
    
    res.json({ records });
  } catch (error) {
    next(error);
  }
});

export default router;
```

#### **Step 2: Register the route in `src/index.ts`**

```typescript
// File: src/index.ts

// 1. Import the new route
import attendanceRoutes from "./routes/attendance.routes";

// 2. Mount the route (add with other routes)
app.use("/api/attendance", attendanceRoutes);
```

#### **Step 3: Restart the server**

```bash
# The dev server auto-restarts with nodemon
# Or manually restart:
npm run dev
```

**Done!** Your new endpoints are now available:
- `POST /api/attendance/checkin`
- `GET /api/attendance/my-attendance`

---

## 🎯 **Best Practices for New Endpoints**

### 1. **Choose the Right HTTP Method**

| Method | Use For |
|--------|---------|
| `GET` | Reading data (list, detail) |
| `POST` | Creating new resources |
| `PATCH` | Partial updates |
| `PUT` | Full replacement |
| `DELETE` | Deleting resources |

### 2. **Use Middleware for Common Logic**

```typescript
// All routes need auth
router.use(authenticate);

// Specific route needs role check
router.get("/admin-only", authorize("ADMIN"), handler);
```

### 3. **Input Validation with Zod**

```typescript
import { z } from "zod";

const CreateLeaveSchema = z.object({
  type: z.enum(["SICK", "CASUAL", "EARNED"]),
  startDate: z.string(),
  endDate: z.string(),
  reason: z.string().min(10)
});

router.post("/", async (req, res, next) => {
  try {
    const data = CreateLeaveSchema.parse(req.body); // Validates input
    // ... rest of logic
  } catch (error) {
    next(error); // Zod errors are auto-handled
  }
});
```

### 4. **Error Handling**

```typescript
router.get("/", async (req, res, next) => {
  try {
    // Your logic here
    
    if (!found) {
      throw new AppError(404, "Resource not found");
    }
    
    res.json({ data });
  } catch (error) {
    next(error); // Pass to error handler
  }
});
```

### 5. **Consistent Response Format**

```typescript
// Success response
res.json({
  success: true,
  data: result,
  message: "Operation successful"
});

// Error response (handled by errorHandler middleware)
throw new AppError(400, "Validation failed");
```

---

## 📁 **File Organization**

### **When to Create a New Route File?**

✅ **Create new file when:**
- Adding a new feature module (e.g., attendance, payroll)
- Endpoint count exceeds 10-15 per file
- Logic is independent from existing routes

❌ **Add to existing file when:**
- Endpoint is closely related to existing ones
- Extending current functionality
- Small number of related endpoints (2-3)

### **Naming Convention**

```
Feature name → filename → route prefix

Attendance  → attendance.routes.ts → /api/attendance
Payroll     → payroll.routes.ts    → /api/payroll
Documents   → document.routes.ts   → /api/documents
Performance → performance.routes.ts → /api/performance
```

---

## 🔧 **Complete Example: Adding Attendance Module**

### **1. Create Route File**

```typescript
// File: src/routes/attendance.routes.ts
import { Router } from "express";
import { z } from "zod";
import { authenticate, authorize } from "../middleware/auth";
import prisma from "../config/database";
import { AppError } from "../middleware/errorHandler";

const router = Router();
router.use(authenticate);

// Check-in
router.post("/checkin", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    // Check if already checked in today
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existing = await prisma.attendance.findFirst({
      where: {
        userId,
        checkIn: { gte: today }
      }
    });
    
    if (existing) {
      throw new AppError(400, "Already checked in today");
    }
    
    const attendance = await prisma.attendance.create({
      data: {
        userId,
        checkIn: new Date(),
        status: "PRESENT"
      }
    });
    
    res.json({ success: true, attendance });
  } catch (error) {
    next(error);
  }
});

// Check-out
router.patch("/checkout", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const attendance = await prisma.attendance.findFirst({
      where: {
        userId,
        checkIn: { gte: today },
        checkOut: null
      }
    });
    
    if (!attendance) {
      throw new AppError(400, "No active check-in found");
    }
    
    const updated = await prisma.attendance.update({
      where: { id: attendance.id },
      data: { checkOut: new Date() }
    });
    
    res.json({ success: true, attendance: updated });
  } catch (error) {
    next(error);
  }
});

// Get my attendance
router.get("/my-attendance", async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const { month, year } = req.query;
    
    const records = await prisma.attendance.findMany({
      where: { userId },
      orderBy: { checkIn: "desc" },
      take: 30
    });
    
    res.json({ records });
  } catch (error) {
    next(error);
  }
});

// Get team attendance (managers only)
router.get("/team-attendance", authorize("MANAGER", "HR", "ADMIN"), async (req, res, next) => {
  try {
    const userId = req.user!.userId;
    const userRole = req.user!.role;
    
    let whereClause: any = {};
    
    if (userRole === "MANAGER") {
      // Get team members
      const teamMembers = await prisma.user.findMany({
        where: { reportingManagerId: userId },
        select: { id: true }
      });
      
      whereClause.userId = {
        in: teamMembers.map(m => m.id)
      };
    }
    
    const records = await prisma.attendance.findMany({
      where: whereClause,
      include: {
        user: {
          select: {
            firstName: true,
            lastName: true,
            employeeId: true
          }
        }
      },
      orderBy: { checkIn: "desc" }
    });
    
    res.json({ records });
  } catch (error) {
    next(error);
  }
});

export default router;
```

### **2. Register in `src/index.ts`**

```typescript
// Add import at top
import attendanceRoutes from "./routes/attendance.routes";

// Add route mounting
app.use("/api/attendance", attendanceRoutes);
```

### **3. Test the Endpoints**

```bash
# Check-in
curl -X POST http://localhost:5000/api/attendance/checkin \
  -H "Authorization: Bearer YOUR_TOKEN"

# Check-out
curl -X PATCH http://localhost:5000/api/attendance/checkout \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get my attendance
curl http://localhost:5000/api/attendance/my-attendance \
  -H "Authorization: Bearer YOUR_TOKEN"

# Get team attendance (manager only)
curl http://localhost:5000/api/attendance/team-attendance \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## 📝 **Quick Checklist for New Endpoints**

- [ ] Create/edit route file in `src/routes/`
- [ ] Import required dependencies (`Router`, `authenticate`, etc.)
- [ ] Define endpoint handlers
- [ ] Add input validation (Zod)
- [ ] Add authentication/authorization middleware
- [ ] Implement database queries (Prisma)
- [ ] Add error handling (try/catch + next)
- [ ] Export router
- [ ] Import in `src/index.ts`
- [ ] Mount route with `app.use()`
- [ ] Restart server (auto with nodemon)
- [ ] Test with curl or Postman

---

## 🎓 **Summary**

### **To answer your questions:**

1. **How many endpoints?** 
   - **17 active endpoints** across 4 route files

2. **Do I just add files to routes folder?**
   - **Almost!** You need to:
     1. Create/edit file in `src/routes/`
     2. Register it in `src/index.ts` with `app.use()`
     3. Server auto-restarts (with nodemon)

### **Two Ways to Add Endpoints:**

| Method | When to Use | Steps |
|--------|-------------|-------|
| **Add to existing file** | Related to existing feature | 1. Edit route file<br>2. Add endpoint<br>3. Done! |
| **Create new file** | New feature module | 1. Create route file<br>2. Register in `index.ts`<br>3. Done! |

---

**The system is designed for easy expansion!** Adding new endpoints is straightforward and follows the same pattern every time. 🚀
