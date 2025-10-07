# CoreShift HRMS - Development Guide

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture](#architecture)
3. [Getting Started](#getting-started)
4. [Development Workflow](#development-workflow)
5. [API Documentation](#api-documentation)
6. [Database Schema](#database-schema)
7. [Authentication & Authorization](#authentication--authorization)
8. [Best Practices](#best-practices)
9. [Deployment](#deployment)

## 🎯 Project Overview

CoreShift HRMS is a full-stack AI-powered HR management system with three main components:

1. **Frontend** (Next.js 14 + TypeScript)
2. **Backend API** (Node.js + Express + Prisma + PostgreSQL)
3. **AI Services** (Python + FastAPI)

### Technology Choices

**Why Next.js 14?**
- App Router for better performance and routing
- Server Components for reduced client-side JavaScript
- Built-in optimizations (Image, Font, Script)
- Excellent TypeScript support

**Why Prisma?**
- Type-safe database queries
- Excellent migration system
- Great developer experience
- Auto-generated TypeScript types

**Why FastAPI for AI?**
- Fast async Python framework
- Automatic API documentation
- Excellent for ML/AI workloads
- Type hints and validation

## 🏗 Architecture

### System Architecture

```
┌─────────────┐
│   Browser   │
└─────┬───────┘
      │
      ├──────────────────┐
      │                  │
┌─────▼──────┐    ┌─────▼──────────┐
│  Next.js   │    │   Socket.io    │
│  Frontend  │    │   (Real-time)  │
└─────┬──────┘    └─────┬──────────┘
      │                  │
      ├──────────────────┘
      │
┌─────▼──────────────────────────┐
│     Express.js Backend API     │
│  (Authentication, CRUD, Logic) │
└─────┬──────────────┬───────────┘
      │              │
      │              │
┌─────▼─────┐  ┌────▼──────────┐
│PostgreSQL │  │  Redis/BullMQ │
│  Database │  │  (Cache/Queue)│
└───────────┘  └───────────────┘

      ┌───────────────┐
      │   FastAPI     │
      │  AI Services  │
      │ (GPT-4, ML)   │
      └───────────────┘
```

### Database Design

**Key Principles:**
- Normalized structure for data integrity
- Indexes on frequently queried fields
- JSON columns for flexible metadata
- Audit logs for compliance
- Soft deletes where appropriate

### API Design

**RESTful Principles:**
- Resources: `/api/users`, `/api/leaves`, etc.
- HTTP methods: GET, POST, PATCH, DELETE
- Status codes: 200, 201, 400, 401, 403, 404, 500
- Consistent error responses
- Pagination for list endpoints

## 🚀 Getting Started

### Development Environment Setup

#### 1. Install Dependencies

**System Requirements:**
```bash
# Node.js (via nvm)
nvm install 20
nvm use 20

# Python (via pyenv)
pyenv install 3.11.0
pyenv local 3.11.0

# PostgreSQL
brew install postgresql@15
brew services start postgresql@15

# Redis
brew install redis
brew services start redis
```

#### 2. Database Setup

```bash
# Create database
createdb hrms_db

# Run migrations
cd backend
npx prisma migrate dev

# Seed database (optional)
npx prisma db seed
```

#### 3. Environment Configuration

Copy and configure environment files:

```bash
# Frontend
cd frontend
cp .env.example .env.local

# Backend
cd backend
cp .env.example .env

# AI Services
cd ai-services
cp .env.example .env
```

## 💻 Development Workflow

### Running All Services

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

**Terminal 3 - AI Services:**
```bash
cd ai-services
source venv/bin/activate
python main.py
```

**Terminal 4 - Redis (if not running as service):**
```bash
redis-server
```

### Code Style & Linting

**Frontend:**
```bash
npm run lint        # Check for issues
npm run lint:fix    # Auto-fix issues
npm run format      # Prettier formatting
```

**Backend:**
```bash
npm run lint
npm run format
```

**AI Services:**
```bash
black .             # Format Python code
pylint services/    # Check for issues
```

### Git Workflow

1. Create feature branch: `git checkout -b feature/your-feature`
2. Make changes and commit: `git commit -m "feat: add feature"`
3. Push branch: `git push origin feature/your-feature`
4. Create Pull Request
5. Code review and merge

**Commit Message Convention:**
- `feat:` New feature
- `fix:` Bug fix
- `docs:` Documentation
- `style:` Formatting
- `refactor:` Code restructuring
- `test:` Adding tests
- `chore:` Maintenance

## 📚 API Documentation

### Authentication

#### Sign Up
```http
POST /api/auth/signup
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123",
  "firstName": "John",
  "lastName": "Doe",
  "employeeId": "EMP001",
  "role": "EMPLOYEE"
}
```

#### Sign In
```http
POST /api/auth/signin
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "SecurePass123"
}

Response:
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc...",
  "user": {...}
}
```

#### Protected Routes
```http
GET /api/users/me
Authorization: Bearer <accessToken>
```

### Leave Management

#### Apply for Leave
```http
POST /api/leaves
Authorization: Bearer <accessToken>
Content-Type: application/json

{
  "type": "CASUAL",
  "startDate": "2025-10-10",
  "endDate": "2025-10-12",
  "days": 3,
  "reason": "Family vacation"
}
```

### AI Services

#### Resume Screening
```http
POST /api/ai/resume-screening
Content-Type: application/json

{
  "resume_text": "John Doe...",
  "job_requirements": "5 years Python...",
  "required_skills": ["Python", "FastAPI", "ML"]
}
```

## 🗄 Database Schema

### User Model
```prisma
model User {
  id           String   @id @default(uuid())
  email        String   @unique
  passwordHash String
  role         Role     @default(EMPLOYEE)
  firstName    String
  lastName     String
  employeeId   String   @unique
  // ... more fields
}
```

### Common Patterns

**Timestamps:**
```prisma
createdAt DateTime @default(now())
updatedAt DateTime @updatedAt
```

**Soft Deletes:**
```prisma
deletedAt DateTime?
```

**Audit Trail:**
```prisma
createdBy String?
updatedBy String?
```

## 🔐 Authentication & Authorization

### JWT Token Structure

**Access Token (15 minutes):**
```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "EMPLOYEE",
  "permissions": {
    "view_salary": false,
    "pii_access": false
  }
}
```

**Refresh Token (7 days):**
```json
{
  "userId": "uuid"
}
```

### RBAC Implementation

**Roles:**
- `EMPLOYEE`: Basic access
- `MANAGER`: Team management
- `HR`: Full HR operations
- `ADMIN`: System administration

**Permissions:**
```typescript
{
  dept_scope: "Engineering",
  view_salary: true,
  pii_access: true,
  approve_leaves: true
}
```

### Protecting Routes

**Frontend:**
```typescript
// middleware.ts
export function middleware(request: NextRequest) {
  const token = request.cookies.get('accessToken')
  if (!token) {
    return NextResponse.redirect(new URL('/auth/signin', request.url))
  }
}
```

**Backend:**
```typescript
// Protected route
router.get('/users', authenticate, authorize('HR', 'ADMIN'), handler)
```

## ✅ Best Practices

### Frontend

1. **Component Structure:**
   - Keep components small and focused
   - Use composition over inheritance
   - Extract reusable logic to custom hooks

2. **State Management:**
   - Use TanStack Query for server state
   - Use React Context for global UI state
   - Keep state as local as possible

3. **Performance:**
   - Use Next.js Image component
   - Implement code splitting
   - Memoize expensive computations

### Backend

1. **Error Handling:**
   - Use custom error classes
   - Always return consistent error structure
   - Log errors with context

2. **Database:**
   - Use transactions for multi-step operations
   - Index frequently queried fields
   - Use select to limit returned fields

3. **Security:**
   - Validate all inputs with Zod
   - Sanitize user-generated content
   - Use parameterized queries (Prisma does this)

### AI Services

1. **API Keys:**
   - Never commit API keys
   - Use environment variables
   - Implement fallback behavior

2. **Error Handling:**
   - Handle OpenAI rate limits
   - Provide fallback responses
   - Log AI service failures

## 🚀 Deployment

### Frontend (Vercel)

```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

### Backend (Render)

1. Connect GitHub repository
2. Add environment variables
3. Set build command: `npm install && npx prisma generate && npm run build`
4. Set start command: `npm start`

### Database (Render PostgreSQL)

1. Create PostgreSQL instance
2. Copy connection string
3. Add to backend environment variables
4. Run migrations: `npx prisma migrate deploy`

### AI Services (Render Python)

1. Create Python service
2. Set build command: `pip install -r requirements.txt`
3. Set start command: `python main.py`

### Environment Variables

**Production Settings:**
- `NODE_ENV=production`
- Use strong JWT secrets
- Enable CORS only for production domains
- Use production database
- Configure proper logging

## 🧪 Testing

### Frontend Tests
```bash
npm test              # Run all tests
npm test -- --watch   # Watch mode
npm run test:coverage # Coverage report
```

### Backend Tests
```bash
npm test
npm run test:e2e     # End-to-end tests
```

### AI Services Tests
```bash
pytest
pytest --cov        # With coverage
```

## 📊 Monitoring & Logging

### Logging Best Practices

**Backend:**
```typescript
logger.info({ userId, action: 'LOGIN' }, 'User logged in')
logger.error({ error, userId }, 'Failed to process payroll')
```

**Structured Logs:**
- Use JSON format
- Include correlation IDs
- Log important business events
- Never log sensitive data (passwords, tokens)

### Monitoring

**Key Metrics:**
- API response times
- Error rates
- Database query performance
- AI service latency
- Real-time connection count

## 🤝 Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for detailed contribution guidelines.

## 📞 Support

- **Email**: dev-team@coreshift.com
- **Slack**: #hrms-development
- **Documentation**: https://docs.coreshift.com

---

Happy Coding! 🚀

