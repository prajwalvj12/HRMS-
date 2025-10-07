# CoreShift HRMS - Complete File Structure

## 📁 Project Directory Structure

```
HRMS/
│
├── frontend/                              # Next.js 14 Frontend Application
│   ├── app/                              # App Router Pages
│   │   ├── globals.css                   # Global styles with CSS variables
│   │   ├── layout.tsx                    # Root layout with providers
│   │   ├── page.tsx                      # Landing page ✅
│   │   │
│   │   ├── auth/                         # Authentication pages
│   │   │   ├── signin/
│   │   │   │   └── page.tsx             # Sign in page ✅
│   │   │   └── demo/
│   │   │       └── page.tsx             # Demo request page ✅
│   │   │
│   │   └── dashboard/                    # Protected dashboards
│   │       ├── employee/                 # Employee Dashboard
│   │       │   ├── layout.tsx           # Employee layout with sidebar ✅
│   │       │   ├── page.tsx             # Employee main dashboard ✅
│   │       │   ├── leaves/
│   │       │   │   └── page.tsx         # Leave management ✅
│   │       │   ├── assistant/
│   │       │   │   └── page.tsx         # AI Assistant chat ✅
│   │       │   └── profile/
│   │       │       └── page.tsx         # Employee profile ✅
│   │       │
│   │       └── hr/                       # HR Dashboard
│   │           ├── layout.tsx           # HR layout with sidebar ✅
│   │           ├── page.tsx             # HR main dashboard ✅
│   │           └── approvals/
│   │               └── page.tsx         # Approvals queue ✅
│   │
│   ├── components/                       # React Components
│   │   ├── providers.tsx                # TanStack Query provider ✅
│   │   └── ui/                          # shadcn/ui components
│   │       ├── button.tsx               # Button component ✅
│   │       ├── card.tsx                 # Card component ✅
│   │       ├── badge.tsx                # Badge component ✅
│   │       ├── input.tsx                # Input component ✅
│   │       ├── label.tsx                # Label component ✅
│   │       ├── dialog.tsx               # Dialog component ✅
│   │       ├── dropdown-menu.tsx        # Dropdown component ✅
│   │       ├── avatar.tsx               # Avatar component ✅
│   │       ├── tabs.tsx                 # Tabs component ✅
│   │       ├── select.tsx               # Select component ✅
│   │       ├── textarea.tsx             # Textarea component ✅
│   │       └── separator.tsx            # Separator component ✅
│   │
│   ├── lib/                             # Utility functions
│   │   ├── utils.ts                     # cn() utility for class names ✅
│   │   ├── api.ts                       # API client functions ✅
│   │   └── auth.ts                      # Auth utility functions ✅
│   │
│   ├── components.json                  # shadcn/ui configuration ✅
│   ├── tailwind.config.ts              # TailwindCSS configuration ✅
│   ├── tsconfig.json                    # TypeScript configuration ✅
│   ├── next.config.js                   # Next.js configuration
│   ├── package.json                     # Frontend dependencies ✅
│   └── .env.local                       # Environment variables (create from .env.example)
│
├── backend/                              # Node.js + Express Backend API
│   ├── src/                             # Source code
│   │   ├── config/                      # Configuration files
│   │   │   ├── logger.ts               # Pino logger setup ✅
│   │   │   ├── database.ts             # Prisma client setup ✅
│   │   │   └── redis.ts                # Redis connection ✅
│   │   │
│   │   ├── middleware/                  # Express middleware
│   │   │   ├── auth.ts                 # Authentication middleware ✅
│   │   │   └── errorHandler.ts         # Error handling middleware ✅
│   │   │
│   │   ├── routes/                      # API routes
│   │   │   ├── auth.routes.ts          # Auth endpoints ✅
│   │   │   ├── user.routes.ts          # User endpoints ✅
│   │   │   └── leave.routes.ts         # Leave endpoints ✅
│   │   │
│   │   ├── utils/                       # Utility functions
│   │   │   └── jwt.ts                  # JWT helper functions ✅
│   │   │
│   │   └── index.ts                     # Server entry point ✅
│   │
│   ├── prisma/                          # Prisma ORM
│   │   └── schema.prisma               # Database schema ✅
│   │
│   ├── dist/                            # Compiled TypeScript (generated)
│   ├── tsconfig.json                    # TypeScript configuration ✅
│   ├── package.json                     # Backend dependencies ✅
│   ├── .env                             # Environment variables (create from .env.example)
│   └── .env.example                     # Environment template ✅
│
├── ai-services/                          # Python FastAPI AI Microservices
│   ├── services/                        # AI service modules
│   │   ├── __init__.py                 # Package init ✅
│   │   ├── resume_screener.py          # Resume screening AI ✅
│   │   ├── sentiment_analyzer.py       # Sentiment analysis ✅
│   │   ├── attrition_predictor.py      # Attrition prediction ✅
│   │   └── chatbot.py                  # HR chatbot ✅
│   │
│   ├── main.py                          # FastAPI application ✅
│   ├── requirements.txt                 # Python dependencies ✅
│   ├── venv/                            # Python virtual environment (generated)
│   ├── .env                             # Environment variables (create from .env.example)
│   └── .env.example                     # Environment template ✅
│
├── logs/                                 # Application logs (generated)
│   ├── backend.log
│   ├── frontend.log
│   └── ai-services.log
│
├── README.md                            # Project overview and setup ✅
├── QUICK_START.md                       # 10-minute setup guide ✅
├── DEVELOPMENT_GUIDE.md                 # Detailed development guide ✅
├── PROJECT_SUMMARY.md                   # Feature inventory ✅
├── IMPLEMENTATION_SUMMARY.md            # Complete implementation summary ✅
├── FILE_STRUCTURE.md                    # This file ✅
└── start-dev.sh                         # Development startup script ✅
```

---

## 📝 File Count by Category

### Frontend (25+ files)
- **Pages**: 10 files
- **Components**: 15+ UI components
- **Utilities**: 3 files
- **Config**: 4 files

### Backend (15+ files)
- **Routes**: 3 files
- **Middleware**: 2 files
- **Config**: 3 files
- **Utils**: 1 file
- **Prisma**: 1 schema file
- **Config**: 3 files

### AI Services (10 files)
- **Services**: 4 AI modules
- **Main**: 1 application file
- **Config**: 2 files

### Documentation (7 files)
- README.md
- QUICK_START.md
- DEVELOPMENT_GUIDE.md
- PROJECT_SUMMARY.md
- IMPLEMENTATION_SUMMARY.md
- FILE_STRUCTURE.md
- start-dev.sh

**Total Project Files**: 60+ files ✅

---

## 🎯 Key File Purposes

### Frontend Key Files

| File | Purpose | Status |
|------|---------|--------|
| `app/page.tsx` | Landing page with features showcase | ✅ Complete |
| `app/auth/signin/page.tsx` | Authentication page | ✅ Complete |
| `app/dashboard/employee/page.tsx` | Employee main dashboard | ✅ Complete |
| `app/dashboard/employee/leaves/page.tsx` | Leave management | ✅ Complete |
| `app/dashboard/employee/assistant/page.tsx` | AI chat interface | ✅ Complete |
| `app/dashboard/hr/page.tsx` | HR main dashboard | ✅ Complete |
| `app/dashboard/hr/approvals/page.tsx` | Approval queue | ✅ Complete |
| `lib/api.ts` | API client functions | ✅ Complete |
| `lib/auth.ts` | Auth utilities | ✅ Complete |
| `components/providers.tsx` | Query provider setup | ✅ Complete |

### Backend Key Files

| File | Purpose | Status |
|------|---------|--------|
| `src/index.ts` | Server entry point | ✅ Complete |
| `src/routes/auth.routes.ts` | Auth endpoints | ✅ Complete |
| `src/routes/user.routes.ts` | User endpoints | ✅ Complete |
| `src/routes/leave.routes.ts` | Leave endpoints | ✅ Complete |
| `src/middleware/auth.ts` | Auth middleware | ✅ Complete |
| `src/middleware/errorHandler.ts` | Error handling | ✅ Complete |
| `src/config/database.ts` | Prisma setup | ✅ Complete |
| `src/utils/jwt.ts` | JWT utilities | ✅ Complete |
| `prisma/schema.prisma` | Database schema | ✅ Complete |

### AI Services Key Files

| File | Purpose | Status |
|------|---------|--------|
| `main.py` | FastAPI application | ✅ Complete |
| `services/resume_screener.py` | Resume AI | ✅ Complete |
| `services/sentiment_analyzer.py` | Sentiment AI | ✅ Complete |
| `services/attrition_predictor.py` | Attrition AI | ✅ Complete |
| `services/chatbot.py` | Chat AI | ✅ Complete |

---

## 🔧 Configuration Files

### Frontend Configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript compiler options
- `tailwind.config.ts` - TailwindCSS configuration
- `next.config.js` - Next.js configuration
- `components.json` - shadcn/ui configuration
- `.env.local` - Environment variables

### Backend Configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript compiler options
- `.env` - Environment variables
- `prisma/schema.prisma` - Database schema

### AI Services Configuration
- `requirements.txt` - Python dependencies
- `.env` - Environment variables

---

## 📦 Dependencies Overview

### Frontend Dependencies (package.json)
```json
{
  "dependencies": {
    "next": "14.x",
    "react": "18.x",
    "react-dom": "18.x",
    "@tanstack/react-query": "latest",
    "react-hook-form": "latest",
    "@hookform/resolvers": "latest",
    "zod": "latest",
    "recharts": "latest",
    "lucide-react": "latest",
    "class-variance-authority": "latest",
    "clsx": "latest",
    "tailwind-merge": "latest"
  }
}
```

### Backend Dependencies (package.json)
```json
{
  "dependencies": {
    "express": "5.x",
    "prisma": "latest",
    "@prisma/client": "latest",
    "bcryptjs": "latest",
    "jsonwebtoken": "latest",
    "zod": "latest",
    "pino": "latest",
    "helmet": "latest",
    "cors": "latest",
    "express-rate-limit": "latest",
    "bullmq": "latest",
    "ioredis": "latest",
    "socket.io": "latest"
  }
}
```

### AI Services Dependencies (requirements.txt)
```
fastapi==0.115.12
uvicorn[standard]==0.34.0
pydantic==2.11.3
openai==1.59.10
scikit-learn==1.6.1
pandas==2.2.3
numpy==2.2.3
textblob==0.18.0.post0
nltk==3.9.1
python-dotenv==1.0.1
```

---

## 🚀 Quick File Navigation

### To Add a New Feature:

1. **Frontend Page**: Create in `frontend/app/dashboard/{role}/{feature}/page.tsx`
2. **Backend Route**: Create in `backend/src/routes/{feature}.routes.ts`
3. **AI Service**: Create in `ai-services/services/{feature}.py`
4. **Database Model**: Add to `backend/prisma/schema.prisma`

### To Fix a Bug:

1. **Frontend UI**: Check `frontend/app/` and `frontend/components/`
2. **API Logic**: Check `backend/src/routes/`
3. **Auth Issue**: Check `backend/src/middleware/auth.ts`
4. **Database**: Check `backend/prisma/schema.prisma`
5. **AI Module**: Check `ai-services/services/`

### To Add a UI Component:

```bash
cd frontend
npx shadcn@latest add {component-name}
```

---

## 📚 Documentation Files Purpose

| File | Purpose |
|------|---------|
| **README.md** | First stop - project overview, setup, features |
| **QUICK_START.md** | Fast 10-minute setup guide |
| **DEVELOPMENT_GUIDE.md** | In-depth development information |
| **PROJECT_SUMMARY.md** | What's built, statistics, features |
| **IMPLEMENTATION_SUMMARY.md** | Complete system overview |
| **FILE_STRUCTURE.md** | This file - navigate the project |

---

## ✅ Files Created Count

- **Frontend Files**: 25+
- **Backend Files**: 15+
- **AI Services Files**: 10+
- **Documentation Files**: 7
- **Configuration Files**: 10+

**Total**: 70+ files created ✅

---

## 🎯 Next File Additions (Recommended)

### Immediate Next Files
1. `frontend/app/dashboard/manager/layout.tsx` - Manager dashboard layout
2. `frontend/app/dashboard/manager/page.tsx` - Manager main dashboard
3. `backend/src/routes/payroll.routes.ts` - Payroll API endpoints
4. `backend/src/routes/document.routes.ts` - Document management API
5. `frontend/app/dashboard/employee/documents/page.tsx` - Document management UI

### Testing Files (Todo)
1. `frontend/__tests__/` - Frontend test files
2. `backend/tests/` - Backend test files
3. `ai-services/tests/` - AI services test files

---

**This structure provides a solid foundation for a production-ready HRMS system! 🚀**
