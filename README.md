# CoreShift HRMS

**Next-Generation AI-Powered Human Resource Management System**

---

## 🚀 Quick Start

```bash
# Backend
cd backend
npm install
npx prisma generate && npx prisma migrate dev
npm run dev  # http://localhost:5000

# Frontend
cd frontend
npm install
npm run dev  # http://localhost:3000
```

## 📚 Documentation

**➡️ [Complete Documentation](./DOCUMENTATION.md)** - Everything you need to know

## ✨ Features

- ✅ Multi-role authentication (Employee, Manager, HR, Admin)
- ✅ Leave management with approval workflows
- ✅ Team management and goal setting
- ✅ Attendance tracking
- ✅ Document management
- ✅ Payroll view
- ✅ Learning & Development
- ✅ Performance reviews
- ✅ User management (HR/ADMIN)
- ✅ Real-time notifications
- ✅ AI-powered features

## 🛠 Tech Stack

**Frontend:** Next.js 14, React 18, TailwindCSS, shadcn/ui  
**Backend:** Node.js 20, Express, Prisma, SQLite/PostgreSQL  
**AI/ML:** Python FastAPI, OpenAI GPT-4  

## 🧪 Test Credentials

All passwords: `12345678`

- **HR:** `e@company.com`
- **Manager:** `b@company.com`
- **Employee:** `c@company.com`

## 📖 Documentation Sections

- **[Quick Start](./DOCUMENTATION.md#quick-start)** - Get running in 5 minutes
- **[Architecture](./DOCUMENTATION.md#architecture)** - Tech stack and structure
- **[Active Features](./DOCUMENTATION.md#active-features)** - What's implemented
- **[API Reference](./DOCUMENTATION.md#api-reference)** - All endpoints
- **[User Management](./DOCUMENTATION.md#user-management)** - HR permissions
- **[Database Schema](./DOCUMENTATION.md#database-schema)** - Data models
- **[Testing Guide](./DOCUMENTATION.md#testing-guide)** - How to test
- **[Troubleshooting](./DOCUMENTATION.md#troubleshooting)** - Common issues

## 🎯 Project Status

**✅ Phase 1:** Core Features (Complete)
- Authentication, Leave Management, Team Management, Goals, Attendance, Documents, Payroll, Learning

**🚧 Phase 2:** Advanced Features (In Progress)
- AI Services, Real-time Notifications, AWS S3, Email/SMS

**📋 Phase 3:** Enterprise Features (Planned)
- Interview Scheduling, Onboarding, Asset Management, Mobile App

## 📁 Structure

```
HRMS/
├── frontend/          # Next.js 14 App
├── backend/           # Express API + Prisma
├── ai-services/       # Python FastAPI
└── DOCUMENTATION.md   # Complete Documentation
```

## 🐛 Common Issues

```bash
# Port in use
lsof -ti:5000 | xargs kill -9

# Database lock
pkill -f "nodemon.*tsx.*index.ts"

# Reset database
cd backend && npx prisma migrate reset
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch
3. Commit changes
4. Push and open Pull Request

## 📄 License

ISC License

---

**For detailed documentation, see [DOCUMENTATION.md](./DOCUMENTATION.md)**

Built with ❤️ for modern workplaces
