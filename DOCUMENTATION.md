# CoreShift HRMS - Complete Documentation

**AI-Powered Human Resource Management System**

---

## 📑 Table of Contents

1. [Overview](#overview)
2. [Quick Start](#quick-start)
3. [Architecture](#architecture)
4. [Active Features](#active-features)
5. [API Reference](#api-reference)
6. [User Management](#user-management)
7. [Database Schema](#database-schema)
8. [Testing Guide](#testing-guide)
9. [Deployment](#deployment)
10. [Troubleshooting](#troubleshooting)

---

## 🚀 Overview

CoreShift is a next-generation Human Resource Management System built with:
- **Frontend**: Next.js 14 (TypeScript), React 18, TailwindCSS, shadcn/ui
- **Backend**: Node.js 20 + Express, Prisma + SQLite (dev) / PostgreSQL (prod)
- **AI/ML**: Python 3.11 FastAPI, OpenAI API
- **Real-time**: Socket.io with Redis (optional for dev)

### Key Features
- ✅ Multi-role authentication (Employee, Manager, HR, Admin)
- ✅ Leave management with approval workflows
- ✅ Team management and reporting hierarchy
- ✅ Goal setting and tracking
- ✅ Attendance management
- ✅ Document management with file uploads
- ✅ Payroll view
- ✅ Learning & Development
- ✅ Performance reviews
- ✅ User management (HR/ADMIN)
- ✅ Real-time notifications
- ✅ AI-powered features (resume screening, sentiment analysis)

---

## ⚡ Quick Start

### Prerequisites
- Node.js 20+
- Python 3.11+
- SQLite (for dev) or PostgreSQL 15+ (for prod)
- Redis 7+ (optional for dev)

### 1. Clone and Setup Backend

```bash
cd /Users/pjamkhandi/Downloads/HRMS/backend
npm install

# Create .env file
echo 'DATABASE_URL="file:/Users/pjamkhandi/Downloads/HRMS/backend/prisma/dev.db"' > .env
echo 'PORT=5000' >> .env
echo 'NODE_ENV=development' >> .env
echo 'JWT_SECRET=dev-secret-12345678' >> .env
echo 'JWT_REFRESH_SECRET=dev-refresh-secret-12345678' >> .env
echo 'ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3002' >> .env

# Generate Prisma Client and run migrations
npx prisma generate
npx prisma migrate dev --name init

# Start backend
npm run dev
```

Backend runs on http://localhost:5000

### 2. Setup Frontend

```bash
cd /Users/pjamkhandi/Downloads/HRMS/frontend
npm install

# Create .env.local
echo 'NEXT_PUBLIC_API_URL=http://localhost:5000' > .env.local
echo 'NEXT_PUBLIC_AI_API_URL=http://localhost:8000' >> .env.local

# Start frontend
npm run dev
```

Frontend runs on http://localhost:3000

### 3. Test Credentials

**HR Account:**
- Email: `e@company.com`
- Password: `12345678`

**Manager Account:**
- Email: `b@company.com`
- Password: `12345678`

**Employee Accounts:**
- Email: `c@company.com` / `d@company.com` / `jane@company.com`
- Password: `12345678`

---

## 🏗 Architecture

### Tech Stack

#### Frontend
- **Framework**: Next.js 14 with App Router (TypeScript)
- **UI Library**: shadcn/ui + TailwindCSS
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts
- **Icons**: Lucide React

#### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: SQLite (dev) / PostgreSQL 15 (prod)
- **Cache**: Redis (optional)
- **Auth**: JWT with bcrypt
- **RBAC**: Custom middleware
- **File Upload**: Multer
- **Real-time**: Socket.io

#### AI Services
- **Framework**: Python FastAPI
- **LLM**: OpenAI GPT-4
- **NLP**: TextBlob, NLTK

### Project Structure

```
HRMS/
├── frontend/
│   ├── app/
│   │   ├── (landing)/page.tsx          # Landing page
│   │   ├── auth/
│   │   │   ├── signin/page.tsx         # Sign in
│   │   │   └── signup/page.tsx         # Sign up
│   │   └── dashboard/
│   │       ├── employee/               # Employee dashboard
│   │       ├── manager/                # Manager dashboard
│   │       └── hr/                     # HR dashboard
│   ├── components/                     # React components
│   ├── lib/                           # Utilities
│   └── public/                        # Static assets
│
├── backend/
│   ├── src/
│   │   ├── config/                    # Configuration
│   │   ├── middleware/                # Auth, error handling
│   │   ├── routes/                    # API routes
│   │   └── index.ts                   # Server entry
│   └── prisma/
│       ├── schema.prisma              # Database schema
│       └── dev.db                     # SQLite database
│
└── ai-services/                       # Python FastAPI
    ├── services/                      # AI implementations
    ├── main.py                       # FastAPI app
    └── requirements.txt              # Dependencies
```

---

## ✅ Active Features

### 1. Authentication & Authorization

**Pages:**
- Landing Page (`/`)
- Sign Up (`/auth/signup`)
- Sign In (`/auth/signin`)

**API Endpoints:**
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/refresh` - Refresh token
- `GET /api/auth/me` - Current user
- `GET /api/auth/managers` - List managers

**Features:**
- Multi-role registration (EMPLOYEE, MANAGER, HR, ADMIN)
- JWT authentication (access + refresh tokens)
- Password hashing with bcrypt
- Role-based dashboard routing
- Session management

---

### 2. Leave Management

**Pages:**
- Employee: Request Leave (`/dashboard/employee/leaves`)
- Manager: Approve Leaves (`/dashboard/manager/approvals`)
- HR: All Approvals (`/dashboard/hr/approvals`)

**API Endpoints:**
- `POST /api/leaves` - Apply for leave
- `GET /api/leaves/my-leaves` - Get user's leaves
- `GET /api/leaves/pending-approvals` - Pending approvals
- `PATCH /api/leaves/:id/status` - Approve/reject leave

**Features:**
- Leave types: SICK, CASUAL, ANNUAL, MATERNITY, PATERNITY
- Date range selection
- Reason for leave
- Manager approval workflow
- Leave balance tracking
- Status tracking (PENDING, APPROVED, REJECTED)

---

### 3. Team Management (Manager)

**Pages:**
- Manager Dashboard (`/dashboard/manager`)
- Team Roster (`/dashboard/manager/team`)
- Team Approvals (`/dashboard/manager/approvals`)
- Team Goals (`/dashboard/manager/goals`)
- Team Calendar (`/dashboard/manager/calendar`)
- Performance Reviews (`/dashboard/manager/performance`)
- Announcements (`/dashboard/manager/announcements`)

**API Endpoints:**
- `GET /api/users/team/members` - Get direct reports
- `GET /api/leaves/pending-approvals` - Team leave requests
- `POST /api/goals` - Create team goals
- `GET /api/goals/team` - Get team goals

**Features:**
- View team members (direct reports only)
- Approve/reject leave requests
- Create and assign goals
- Track team performance
- View team calendar
- Post announcements
- Team size and status overview

---

### 4. Goal Setting & Tracking

**Pages:**
- Manager: Create Goals (`/dashboard/manager/goals`)
- Employee: Track Goals (`/dashboard/employee/goals`)

**API Endpoints:**
- `POST /api/goals` - Create goal (Manager)
- `GET /api/goals/team` - Team goals (Manager)
- `GET /api/goals/my-goals` - My goals (Employee)
- `PATCH /api/goals/:id` - Update goal
- `PATCH /api/goals/:id/status` - Update status (Employee)

**Features:**
- Kanban board view (NOT_STARTED, IN_PROGRESS, COMPLETED)
- Drag-and-drop status updates
- Due date tracking
- Manager can create and assign goals
- Employee can update progress

---

### 5. Attendance Management

**Pages:**
- Employee: Check-in/out (`/dashboard/employee/attendance`)
- Manager: Team Attendance (`/dashboard/manager/attendance`)
- HR: Organization Attendance (`/dashboard/hr/attendance`)

**API Endpoints:**
- `POST /api/attendance/check-in` - Check in
- `POST /api/attendance/check-out` - Check out
- `GET /api/attendance/my-attendance` - My attendance
- `GET /api/attendance/team` - Team attendance (Manager)
- `GET /api/attendance/team/report` - Team report (Manager)

**Features:**
- One-click check-in/check-out
- Automatic hours calculation
- Attendance history
- Status: PRESENT, ABSENT, HALF_DAY, LEAVE, HOLIDAY
- Location tracking (Office, Remote, Field)
- Monthly attendance report

---

### 6. Document Management

**Pages:**
- Employee: Upload Documents (`/dashboard/employee/documents`)

**API Endpoints:**
- `POST /api/documents/upload` - Upload document
- `GET /api/documents/my-documents` - My documents
- `GET /api/documents/team/:userId` - Team documents (Manager/HR)
- `DELETE /api/documents/:id` - Delete document
- `PATCH /api/documents/:id/verify` - Verify document (HR)

**Features:**
- File upload (RESUME, ID_PROOF, ADDRESS_PROOF, etc.)
- Document types: RESUME, ID_PROOF, ADDRESS_PROOF, EDUCATION, EXPERIENCE, CONTRACT, POLICY, OTHER
- File size tracking
- Verification workflow (HR)
- Download functionality
- Encrypted storage support

---

### 7. Payroll View

**Pages:**
- Employee: View Payslips (`/dashboard/employee/payroll`)
- HR: All Payroll (`/dashboard/hr/payroll`)

**API Endpoints:**
- `GET /api/payroll/my-payslips` - My payslips
- `GET /api/payroll/user/:userId` - User payslips (Manager/HR)
- `GET /api/payroll/all` - All payroll (HR)

**Features:**
- Monthly payslip view
- Earnings breakdown (Basic, HRA, Transport, etc.)
- Deductions breakdown (Tax, PF, etc.)
- Gross and net salary display
- Status: DRAFT, PROCESSED, PAID
- Download payslip (if available)

---

### 8. Learning & Development

**Pages:**
- Employee: My Courses (`/dashboard/employee/learning`)

**API Endpoints:**
- `POST /api/learning/enroll` - Enroll in course
- `PATCH /api/learning/:id/progress` - Update progress
- `GET /api/learning/my-courses` - My courses
- `GET /api/learning/team/:userId` - Team learning (Manager/HR)

**Features:**
- Course catalog
- Enrollment system
- Progress tracking (0-100%)
- Status: NOT_STARTED, IN_PROGRESS, COMPLETED, EXPIRED
- Kanban board view
- Completion date tracking

---

### 9. HR Dashboard & Features

**Pages:**
- HR Dashboard (`/dashboard/hr`)
- Employees (`/dashboard/hr/employees`) ⭐ **NEW**
- Approvals (`/dashboard/hr/approvals`)
- Recruitment (`/dashboard/hr/recruitment`)
- Attendance (`/dashboard/hr/attendance`)
- Payroll (`/dashboard/hr/payroll`)
- Analytics (`/dashboard/hr/analytics`)
- Reports (`/dashboard/hr/reports`)

**API Endpoints:**
- `GET /api/users` - All employees
- `PATCH /api/users/:id` - Update user ⭐ **NEW**
- `DELETE /api/users/:id` - Deactivate user ⭐ **NEW**
- `GET /api/users/managers/list` - All managers ⭐ **NEW**
- `GET /api/leaves/pending-approvals` - All pending leaves

**Features:**
- View all employees
- Search and filter employees
- **Edit employee details** ⭐ **NEW**
- **Change user role** ⭐ **NEW**
- **Change user status** ⭐ **NEW**
- **Reassign reporting manager** ⭐ **NEW**
- **Activate/Deactivate users** ⭐ **NEW**
- Organization statistics
- Department distribution
- Pending leave approvals
- Analytics dashboard

---

### 10. User Management (HR/ADMIN) ⭐ **LATEST FEATURE**

**Permissions Matrix:**

| Action | ADMIN | HR | MANAGER | EMPLOYEE |
|--------|-------|-----|---------|----------|
| View all users | ✅ | ✅ | ❌ | ❌ |
| Update user role | ✅ | ✅* | ❌ | ❌ |
| Change user status | ✅ | ✅ | ❌ | ❌ |
| Reassign manager | ✅ | ✅ | ❌ | ❌ |
| Deactivate user | ✅ | ✅ | ❌ | ❌ |
| Assign ADMIN role | ✅ | ❌ | ❌ | ❌ |

\* HR cannot assign ADMIN role

**Security Features:**
- Users cannot modify their own role or status
- Users cannot delete themselves
- Only ADMIN can create other ADMINs
- Manager validation (must have MANAGER role)
- Prevents circular reporting relationships
- Soft delete (sets status to INACTIVE)

**Use Cases:**
1. **Promote Employee to Manager**: HR changes role from EMPLOYEE to MANAGER
2. **Reassign Team**: HR changes reporting manager for employees
3. **Deactivate User**: HR marks user as INACTIVE (loses system access)
4. **Reactivate User**: HR changes status back to ACTIVE
5. **Update Department**: HR moves employee to different department

---

## 📡 API Reference

### Base URL
- Development: `http://localhost:5000`
- Production: `https://your-api.com`

### Authentication

All authenticated endpoints require Bearer token:
```
Authorization: Bearer {access_token}
```

### Endpoints Summary

#### Authentication
```
POST   /api/auth/signup              # Register new user
POST   /api/auth/signin              # Login
POST   /api/auth/refresh             # Refresh token
GET    /api/auth/me                  # Current user
GET    /api/auth/managers            # List managers
```

#### Users
```
GET    /api/users                    # All users (HR/ADMIN)
GET    /api/users/:id                # User by ID
PATCH  /api/users/:id                # Update user (HR/ADMIN) ⭐ NEW
DELETE /api/users/:id                # Deactivate user (HR/ADMIN) ⭐ NEW
GET    /api/users/managers/list      # All managers (HR/ADMIN) ⭐ NEW
GET    /api/users/team/members       # Direct reports (MANAGER)
```

#### Leaves
```
POST   /api/leaves                   # Apply for leave
GET    /api/leaves/my-leaves         # My leaves
GET    /api/leaves/pending-approvals # Pending (MANAGER/HR)
PATCH  /api/leaves/:id/status        # Approve/reject (MANAGER/HR)
```

#### Goals
```
POST   /api/goals                    # Create goal (MANAGER/HR)
GET    /api/goals/team               # Team goals (MANAGER/HR)
GET    /api/goals/my-goals           # My goals
PATCH  /api/goals/:id                # Update goal (MANAGER/HR)
PATCH  /api/goals/:id/status         # Update status
DELETE /api/goals/:id                # Delete goal (MANAGER/HR)
```

#### Attendance
```
POST   /api/attendance/check-in      # Check in
POST   /api/attendance/check-out     # Check out
GET    /api/attendance/my-attendance # My attendance
GET    /api/attendance/team          # Team attendance (MANAGER/HR)
GET    /api/attendance/team/report   # Team report (MANAGER/HR)
```

#### Documents
```
POST   /api/documents/upload         # Upload document
GET    /api/documents/my-documents   # My documents
GET    /api/documents/team/:userId   # Team documents (MANAGER/HR)
DELETE /api/documents/:id            # Delete document
PATCH  /api/documents/:id/verify     # Verify (HR)
```

#### Payroll
```
GET    /api/payroll/my-payslips      # My payslips
GET    /api/payroll/user/:userId     # User payslips (MANAGER/HR)
GET    /api/payroll/all              # All payroll (HR)
```

#### Learning
```
POST   /api/learning/enroll          # Enroll in course
PATCH  /api/learning/:id/progress    # Update progress
GET    /api/learning/my-courses      # My courses
GET    /api/learning/team/:userId    # Team learning (MANAGER/HR)
GET    /api/learning/team-summary    # Team summary (MANAGER/HR)
GET    /api/learning/all             # All learning (HR)
```

#### AI Services
```
POST   /api/ai/resume-screening      # Screen resume
POST   /api/ai/sentiment-analysis    # Analyze sentiment
POST   /api/ai/attrition-prediction  # Predict attrition
POST   /api/ai/chat                  # AI chatbot
```

---

## 🗄 Database Schema

### Core Models

#### User
```prisma
model User {
  id                String   @id @default(uuid())
  email             String   @unique
  password          String
  firstName         String
  lastName          String
  employeeId        String?  @unique
  role              UserRole @default(EMPLOYEE)
  status            UserStatus @default(ACTIVE)
  department        String?
  designation       String?
  phoneNumber       String?
  dateOfBirth       DateTime?
  dateOfJoining     DateTime?
  profilePicture    String?
  
  // Relationships
  reportingManagerId String?
  reportingManager   User?    @relation("ManagerSubordinates", fields: [reportingManagerId], references: [id])
  subordinates       User[]   @relation("ManagerSubordinates")
  
  leaves            Leave[]
  attendance        Attendance[]
  documents         Document[]
  payroll           Payroll[]
  learning          Learning[]
  assignedGoals     Goal[]   @relation("AssignedGoals")
  createdGoals      Goal[]   @relation("CreatedGoals")
  
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
}

enum UserRole {
  EMPLOYEE
  MANAGER
  HR
  ADMIN
}

enum UserStatus {
  ACTIVE
  INACTIVE
  ON_LEAVE
}
```

#### Leave
```prisma
model Leave {
  id              String      @id @default(uuid())
  userId          String
  user            User        @relation(fields: [userId], references: [id])
  
  type            LeaveType
  startDate       DateTime
  endDate         DateTime
  days            Int
  reason          String
  status          LeaveStatus @default(PENDING)
  
  approvedBy      String?
  approvedAt      DateTime?
  rejectionReason String?
  
  appliedAt       DateTime    @default(now())
}

enum LeaveType {
  SICK
  CASUAL
  ANNUAL
  MATERNITY
  PATERNITY
  UNPAID
}

enum LeaveStatus {
  PENDING
  APPROVED
  REJECTED
  CANCELLED
}
```

#### Goal
```prisma
model Goal {
  id          String     @id @default(uuid())
  title       String
  description String?
  status      GoalStatus @default(NOT_STARTED)
  dueDate     DateTime?
  
  user        User       @relation("AssignedGoals", fields: [userId], references: [id])
  userId      String
  manager     User       @relation("CreatedGoals", fields: [managerId], references: [id])
  managerId   String
  
  createdAt   DateTime   @default(now())
  updatedAt   DateTime   @updatedAt
}

enum GoalStatus {
  NOT_STARTED
  IN_PROGRESS
  COMPLETED
}
```

#### Attendance
```prisma
model Attendance {
  id          String    @id @default(uuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  
  date        DateTime
  checkIn     DateTime?
  checkOut    DateTime?
  hoursWorked Float?
  status      String    @default("PRESENT")
  location    String?
  
  createdAt   DateTime  @default(now())
  
  @@unique([userId, date])
}
```

### Total Tables: 14
- User
- Leave
- Goal
- Attendance
- Document
- Payroll
- Learning
- Performance (planned)
- Announcement (planned)
- AuditLog (planned)
- Notification (planned)
- Integration (planned)
- Setting (planned)
- Report (planned)

---

## 🧪 Testing Guide

### Test User Accounts

All passwords: `12345678`

**HR Account:**
- Email: `e@company.com`
- Role: HR
- Can: View all users, manage employees, approve leaves

**Manager Account:**
- Email: `b@company.com`
- Role: MANAGER
- Team: 4 direct reports (Jane Smith, Cc Dd, Dd Ee, goal GG)
- Can: View team, approve leaves, assign goals

**Employee Accounts:**
- Email: `c@company.com` (Employee: Cc Dd)
- Email: `d@company.com` (Employee: Dd Ee)
- Email: `jane@company.com` (Employee: Jane Smith)
- Can: Apply for leave, view payslips, track goals

### Testing Workflows

#### 1. Leave Request & Approval
```bash
# 1. Login as Employee (c@company.com)
# 2. Navigate to "Leave Requests"
# 3. Click "Request Leave"
# 4. Fill form and submit
# 5. Logout

# 6. Login as Manager (b@company.com)
# 7. Navigate to "Approvals"
# 8. Review and approve/reject leave
```

#### 2. Goal Assignment & Tracking
```bash
# 1. Login as Manager (b@company.com)
# 2. Navigate to "Goals"
# 3. Click "Create Goal"
# 4. Assign to team member
# 5. Logout

# 6. Login as Employee (assigned member)
# 7. Navigate to "Goals"
# 8. Drag goal card to "In Progress"
# 9. Update progress
```

#### 3. User Management (HR)
```bash
# 1. Login as HR (e@company.com)
# 2. Navigate to "Employees"
# 3. Search for employee
# 4. Click actions (⋮) menu
# 5. Select "Edit Employee"
# 6. Change role or status
# 7. Click "Save Changes"
```

### API Testing with cURL

#### Sign Up
```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@company.com",
    "password": "Password123!",
    "firstName": "Test",
    "lastName": "User",
    "role": "EMPLOYEE",
    "employeeId": "EMP999"
  }'
```

#### Sign In
```bash
curl -X POST http://localhost:5000/api/auth/signin \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@company.com",
    "password": "Password123!"
  }'
```

#### Create Leave Request
```bash
curl -X POST http://localhost:5000/api/leaves \
  -H "Authorization: Bearer {token}" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "SICK",
    "startDate": "2025-10-15",
    "endDate": "2025-10-16",
    "days": 2,
    "reason": "Medical appointment"
  }'
```

---

## 🚀 Deployment

### Production Environment Variables

**Backend (.env):**
```env
DATABASE_URL=postgresql://user:pass@host:5432/hrms_prod
PORT=5000
NODE_ENV=production
JWT_SECRET=strong-production-secret
JWT_REFRESH_SECRET=strong-refresh-secret
ALLOWED_ORIGINS=https://your-frontend.vercel.app
REDIS_URL=redis://your-redis-url
AWS_S3_BUCKET=your-bucket
```

**Frontend (.env.local):**
```env
NEXT_PUBLIC_API_URL=https://your-api.com
NEXT_PUBLIC_AI_API_URL=https://your-ai-api.com
```

### Deployment Steps

#### Frontend (Vercel)
```bash
cd frontend
vercel --prod
```

#### Backend (Render/Railway/Heroku)
1. Connect GitHub repository
2. Set environment variables
3. Add build command: `npm install && npx prisma generate`
4. Add start command: `npm start`

#### Database (PostgreSQL)
1. Use Render PostgreSQL or AWS RDS
2. Update `DATABASE_URL` in backend .env
3. Run migrations: `npx prisma migrate deploy`

---

## 🐛 Troubleshooting

### Common Issues

#### 1. Port Already in Use
```bash
# Kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Kill process on port 3000
lsof -ti:3000 | xargs kill -9
```

#### 2. Database Lock Error
```bash
# Kill all backend processes
pkill -f "nodemon.*tsx.*index.ts"
pkill -f "tsx.*index.ts"

# Restart backend
cd backend && npm run dev
```

#### 3. Frontend Module Not Found
```bash
# Install missing shadcn components
npx shadcn-ui@latest add table
npx shadcn-ui@latest add progress
npx shadcn-ui@latest add dialog
npx shadcn-ui@latest add dropdown-menu

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install
```

#### 4. Prisma Client Not Generated
```bash
cd backend
npx prisma generate
npx prisma migrate dev
```

#### 5. Invalid Credentials
```bash
# Reset user password (from backend directory)
node -e "
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const prisma = new PrismaClient();

(async () => {
  const hashedPassword = await bcrypt.hash('12345678', 10);
  await prisma.user.update({
    where: { email: 'e@company.com' },
    data: { password: hashedPassword }
  });
  console.log('Password reset to: 12345678');
})();
"
```

#### 6. CORS Error
Check `ALLOWED_ORIGINS` in backend `.env`:
```env
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3002
```

---

## 📊 Database Management

### Prisma Studio
```bash
cd backend
npx prisma studio
```
Opens at http://localhost:5555

### View Database
```bash
cd backend
sqlite3 prisma/dev.db

# List all tables
.tables

# Query users
SELECT id, email, firstName, lastName, role FROM User;

# Query leaves
SELECT * FROM Leave;

# Exit
.quit
```

### Reset Database
```bash
cd backend
npx prisma migrate reset  # ⚠️ Deletes all data
```

---

## 🎯 Roadmap

### Completed ✅
- [x] Authentication & Authorization
- [x] Leave Management
- [x] Team Management
- [x] Goal Setting & Tracking
- [x] Attendance Management
- [x] Document Management
- [x] Payroll View
- [x] Learning & Development
- [x] User Management (HR/ADMIN)
- [x] Performance Reviews (Basic)
- [x] Team Calendar
- [x] Announcements

### In Progress 🚧
- [ ] Advanced AI Features
- [ ] Real-time Notifications (Socket.io)
- [ ] File Upload to AWS S3
- [ ] Email Notifications (SendGrid)
- [ ] SMS Notifications (Twilio)

### Planned 📋
- [ ] Interview Scheduling
- [ ] Onboarding Workflows
- [ ] Exit Management
- [ ] Asset Management
- [ ] Expense Claims
- [ ] Time Tracking
- [ ] Project Management Integration
- [ ] Mobile App (React Native)

---

## 📝 Notes

### Manager-Employee Relationship
- Employees are assigned to managers via `reportingManagerId`
- Managers see only their direct reports (subordinates)
- HR and ADMIN see all users
- Leave approvals flow to reporting manager
- Goals are assigned by manager to their team

### Role Hierarchy
```
ADMIN
  └── HR
        └── MANAGER
              └── EMPLOYEE
```

### Database Files
- Development: `backend/prisma/dev.db` (SQLite)
- Production: PostgreSQL (configured via DATABASE_URL)

### Ports
- Frontend: 3000 (or 3002)
- Backend: 5000
- AI Services: 8000
- Prisma Studio: 5555
- Redis: 6379 (optional)

---

## 🤝 Support

For issues or questions:
1. Check this documentation
2. Review error logs in terminal
3. Check Prisma Studio (http://localhost:5555)
4. Verify environment variables
5. Ensure all services are running

---

**CoreShift HRMS** - Built with ❤️ for modern workplaces

*Last Updated: October 9, 2025*

