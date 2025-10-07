# CoreShift HRMS - Quick Start Guide

## 🎯 Get Up and Running in 10 Minutes

This guide will help you get CoreShift HRMS running on your local machine quickly.

## 📋 Prerequisites

Before you begin, ensure you have:
- Node.js 20+ installed
- Python 3.11+ installed
- PostgreSQL 15+ installed and running
- Redis installed and running
- Git installed

**Quick Check:**
```bash
node --version    # Should be 20.x or higher
python3 --version # Should be 3.11.x or higher
psql --version    # Should be 15.x or higher
redis-cli ping    # Should return PONG
```

## 🚀 Step-by-Step Setup

### Step 1: Clone and Navigate

```bash
cd /Users/pjamkhandi/Downloads/HRMS
```

### Step 2: Set Up PostgreSQL Database

```bash
# Create database
createdb hrms_db

# Verify
psql -l | grep hrms_db
```

### Step 3: Backend Setup

```bash
cd backend

# Install dependencies
npm install

# Create .env file
cat > .env << 'EOF'
DATABASE_URL="postgresql://$(whoami)@localhost:5432/hrms_db?schema=public"
PORT=5000
NODE_ENV=development
JWT_SECRET=dev-secret-change-in-production-12345678
JWT_REFRESH_SECRET=dev-refresh-secret-change-in-production-12345678
JWT_EXPIRES_IN=15m
JWT_REFRESH_EXPIRES_IN=7d
REDIS_URL=redis://localhost:6379
ALLOWED_ORIGINS=http://localhost:3000
EOF

# Generate Prisma Client
npx prisma generate

# Run database migrations
npx prisma migrate dev --name init

# Start backend (leave this terminal open)
npm run dev
```

**✅ Backend should now be running on http://localhost:5000**

### Step 4: Frontend Setup (New Terminal)

```bash
cd /Users/pjamkhandi/Downloads/HRMS/frontend

# Install dependencies
npm install

# Create .env.local file
cat > .env.local << 'EOF'
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_AI_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:5000
EOF

# Start frontend (leave this terminal open)
npm run dev
```

**✅ Frontend should now be running on http://localhost:3000**

### Step 5: AI Services Setup (New Terminal)

```bash
cd /Users/pjamkhandi/Downloads/HRMS/ai-services

# Create and activate virtual environment
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << 'EOF'
API_HOST=0.0.0.0
API_PORT=8000
API_ENV=development
OPENAI_API_KEY=your-openai-key-here-optional
BACKEND_API_URL=http://localhost:5000
EOF

# Start AI services (leave this terminal open)
python main.py
```

**✅ AI Services should now be running on http://localhost:8000**

## 🧪 Test the Setup

### 1. Check Health Endpoints

```bash
# Backend health
curl http://localhost:5000/health

# AI Services health
curl http://localhost:8000/health

# Frontend (open in browser)
open http://localhost:3000
```

### 2. Create a Test User

```bash
curl -X POST http://localhost:5000/api/auth/signup \
  -H "Content-Type: application/json" \
  -d '{
    "email": "hr@company.com",
    "password": "SecurePass123",
    "firstName": "Jane",
    "lastName": "Smith",
    "employeeId": "HR001",
    "role": "HR",
    "department": "Human Resources"
  }'
```

### 3. Sign In

1. Open http://localhost:3000
2. Click "Sign in"
3. Use credentials:
   - Email: `hr@company.com`
   - Password: `SecurePass123`

## 🎨 Explore the Features

### Landing Page (/)
- Modern design with feature highlights
- Role-based login selector
- Demo request form

### Sign In (/auth/signin)
- JWT authentication
- Role-based routing

### API Documentation
- Backend API: http://localhost:5000/health
- AI Services: http://localhost:8000/docs (FastAPI auto-docs)

## 📊 Database Management

### Prisma Studio (Database GUI)
```bash
cd backend
npx prisma studio
```
Opens at http://localhost:5555

### View Logs
- **Backend**: Check terminal running `npm run dev`
- **Frontend**: Check terminal running `npm run dev`
- **AI Services**: Check terminal running `python main.py`

## 🛠 Common Issues & Solutions

### Issue: Port already in use

**Solution:**
```bash
# Find and kill process on port 3000
lsof -ti:3000 | xargs kill -9

# For port 5000
lsof -ti:5000 | xargs kill -9

# For port 8000
lsof -ti:8000 | xargs kill -9
```

### Issue: Database connection failed

**Solution:**
```bash
# Check if PostgreSQL is running
brew services list | grep postgresql

# Start PostgreSQL
brew services start postgresql@15

# Verify database exists
psql -l | grep hrms_db
```

### Issue: Redis connection failed

**Solution:**
```bash
# Check if Redis is running
brew services list | grep redis

# Start Redis
brew services start redis

# Test Redis
redis-cli ping  # Should return PONG
```

### Issue: Prisma migration failed

**Solution:**
```bash
cd backend

# Reset database (WARNING: Deletes all data)
npx prisma migrate reset

# Or create a new migration
npx prisma migrate dev --name fix_schema
```

### Issue: Python dependencies not installing

**Solution:**
```bash
# Upgrade pip
pip install --upgrade pip

# Install with verbose output
pip install -r requirements.txt -v
```

## 🎯 Next Steps

Now that everything is running:

1. **Explore the Landing Page**: http://localhost:3000
2. **Try the Demo Request**: http://localhost:3000/auth/demo
3. **Sign In as Different Roles**:
   - Create HR user (already done above)
   - Create Employee user
   - Create Manager user
4. **Check API Docs**: http://localhost:8000/docs
5. **Explore Database**: `npx prisma studio` (from backend folder)

## 📚 Additional Resources

- [Full Documentation](./README.md)
- [Development Guide](./DEVELOPMENT_GUIDE.md)
- [API Reference](./API_REFERENCE.md)
- [Database Schema](./backend/prisma/schema.prisma)

## 🆘 Need Help?

If you're stuck:
1. Check the logs in each terminal
2. Verify all services are running
3. Check environment variables
4. Review the error messages
5. Consult the full documentation

## 🎉 Success!

You now have a fully functional AI-powered HRMS running locally! 

**Running Services:**
- ✅ Frontend: http://localhost:3000
- ✅ Backend API: http://localhost:5000
- ✅ AI Services: http://localhost:8000
- ✅ Prisma Studio: http://localhost:5555 (when started)

**What's Available:**
- Beautiful landing page with feature showcase
- Role-based authentication (Employee, HR, Manager)
- JWT-based secure authentication
- PostgreSQL database with comprehensive schema
- AI microservices for resume screening, sentiment analysis, etc.
- Real-time capabilities foundation

**Next Development Steps:**
- Build role-specific dashboards (Employee, HR, Manager)
- Implement leave management workflows
- Add payroll processing
- Create performance review system
- Integrate real-time notifications
- Add file upload to AWS S3
- Implement advanced AI features

Happy coding! 🚀

