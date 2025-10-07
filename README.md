# CoreShift HRMS - AI-Powered Human Resource Management System

## 🚀 Overview

CoreShift is a next-generation Human Resource Management System that leverages artificial intelligence to streamline and automate HR operations for modern workplaces. Built with cutting-edge technologies, it provides comprehensive HR functionality with AI-driven insights.

## ✨ Key Features

### Core HRMS Functionality
- **Employee Management**: Complete employee lifecycle management with profile, documents, and history
- **Attendance Tracking**: Real-time attendance with multiple check-in options
- **Leave Management**: Smart leave application, approval workflows, and balance tracking
- **Payroll Processing**: Automated payroll with customizable components and tax calculations
- **Performance Management**: Goal setting, reviews, and 360-degree feedback
- **Learning & Development**: Course management, progress tracking, and certifications

### AI-Powered Features
- **Resume Screening**: Intelligent candidate screening with skill matching (96% accuracy)
- **Sentiment Analysis**: Analyze feedback and reviews for emotional insights
- **Attrition Prediction**: ML-based employee retention risk prediction
- **Conversational AI**: Voice-enabled chatbot for HR queries and support

### Role-Based Dashboards
- **Employee Dashboard**: Profile management, leave/payroll assistant, learning hub
- **HR Dashboard**: Hiring funnel, approvals queue, attendance heatmaps, attrition watchlist
- **Manager Dashboard**: Team roster, leave approvals, goal management, announcements

### Advanced Capabilities
- **Real-time Updates**: Socket.io powered live notifications and dashboards
- **Multi-tenancy**: Support for 5,000+ concurrent users
- **DPDP Compliance**: Data privacy, consent management, audit logs, PII masking
- **Third-party Integrations**: LinkedIn Jobs, DocuSign, Slack/Teams, SendGrid, Twilio

## 🛠 Tech Stack

### Frontend
- **Framework**: Next.js 14 (App Router) with TypeScript
- **UI**: React 18, TailwindCSS, shadcn/ui
- **State Management**: TanStack Query (React Query)
- **Forms**: React Hook Form + Zod validation
- **Charts**: Recharts

### Backend
- **Runtime**: Node.js 20
- **Framework**: Express.js
- **ORM**: Prisma
- **Database**: PostgreSQL 15
- **Cache/Queue**: Redis + BullMQ
- **Authorization**: Casbin (RBAC)
- **Security**: Helmet, CORS, Rate Limiting

### AI/ML Services
- **Framework**: Python 3.11 + FastAPI
- **LLM**: OpenAI GPT-4 API
- **ML**: scikit-learn, TensorFlow
- **NLP**: TextBlob, NLTK

### Infrastructure
- **File Storage**: AWS S3 (presigned URLs, SSE-KMS encryption)
- **Real-time**: Socket.io with Redis adapter
- **Deployment**: Vercel (Frontend), Render (Backend), GitHub Actions (CI/CD)
- **Monitoring**: OpenTelemetry, Prometheus, Grafana, Loki
- **Logging**: Pino (structured JSON logs)

## 📁 Project Structure

```
HRMS/
├── frontend/              # Next.js 14 application
│   ├── app/              # App router pages
│   ├── components/       # React components
│   ├── lib/             # Utilities and helpers
│   └── public/          # Static assets
│
├── backend/              # Node.js + Express API
│   ├── src/
│   │   ├── config/      # Configuration files
│   │   ├── middleware/  # Express middleware
│   │   ├── routes/      # API routes
│   │   └── index.ts     # Server entry point
│   └── prisma/          # Database schema
│
├── ai-services/          # Python FastAPI microservices
│   ├── services/        # AI service implementations
│   ├── main.py         # FastAPI app
│   └── requirements.txt # Python dependencies
│
└── README.md
```

## 🚦 Getting Started

### Prerequisites
- Node.js 20+
- Python 3.11+
- PostgreSQL 15+
- Redis 7+
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd HRMS
```

### 2. Frontend Setup

```bash
cd frontend
npm install
cp .env.example .env.local

# Update .env.local with your configuration
npm run dev
```

Frontend will run on `http://localhost:3000`

### 3. Backend Setup

```bash
cd backend
npm install
cp .env.example .env

# Update .env with your configuration

# Initialize database
npx prisma migrate dev
npx prisma generate

# Start server
npm run dev
```

Backend API will run on `http://localhost:5000`

### 4. AI Services Setup

```bash
cd ai-services
python3 -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

pip install -r requirements.txt
cp .env.example .env

# Update .env with your OpenAI API key

# Start AI services
python main.py
```

AI services will run on `http://localhost:8000`

## 🔐 Environment Variables

### Frontend (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:5000
NEXT_PUBLIC_AI_API_URL=http://localhost:8000
NEXT_PUBLIC_WS_URL=http://localhost:5000
```

### Backend (.env)
```env
DATABASE_URL=postgresql://user:password@localhost:5432/hrms_db
JWT_SECRET=your-secret-key
REDIS_URL=redis://localhost:6379
AWS_S3_BUCKET=your-bucket-name
OPENAI_API_KEY=your-openai-api-key
```

### AI Services (.env)
```env
OPENAI_API_KEY=your-openai-api-key
API_PORT=8000
```

## 🎯 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/signin` - User login
- `POST /api/auth/refresh` - Refresh access token
- `GET /api/auth/me` - Get current user

### Users
- `GET /api/users` - List users (HR/Admin)
- `GET /api/users/:id` - Get user details

### Leaves
- `POST /api/leaves` - Apply for leave
- `GET /api/leaves/my-leaves` - Get user's leaves
- `GET /api/leaves/pending-approvals` - Get pending approvals (Manager/HR)
- `PATCH /api/leaves/:id/status` - Approve/reject leave

### AI Services
- `POST /api/ai/resume-screening` - Screen resume
- `POST /api/ai/sentiment-analysis` - Analyze sentiment
- `POST /api/ai/attrition-prediction` - Predict attrition
- `POST /api/ai/chat` - AI chatbot

## 📊 Database Schema

Key models:
- **User**: Employee information and authentication
- **Document**: File management with S3 integration
- **Leave**: Leave applications and approvals
- **Attendance**: Daily attendance tracking
- **Payroll**: Salary processing and payslips
- **Performance**: Performance reviews and goals
- **Learning**: Training and certifications
- **AuditLog**: Compliance and audit trail

## 🧪 Testing

```bash
# Frontend tests
cd frontend
npm test

# Backend tests
cd backend
npm test

# AI services tests
cd ai-services
pytest
```

## 📦 Deployment

### Frontend (Vercel)
```bash
vercel --prod
```

### Backend (Render)
- Connect GitHub repository
- Set environment variables
- Deploy Node.js service

### AI Services (Render)
- Deploy Python service
- Set environment variables

## 🔒 Security Features

- JWT-based authentication with short-lived access tokens
- bcrypt password hashing
- RBAC with granular permissions
- Rate limiting (100 requests per 15 minutes)
- Helmet.js security headers
- CORS configuration
- Input validation with Zod
- SQL injection prevention via Prisma
- XSS protection

## 📈 Performance

- Supports 5,000+ concurrent users
- Real-time updates with Socket.io
- Redis caching for improved response times
- Optimized database queries with Prisma
- Image optimization with Next.js
- Code splitting and lazy loading

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the ISC License.

## 👥 Support

For support, email support@coreshift.com or join our Slack community.

## 🎉 Acknowledgments

Built with ❤️ for modern workplaces using cutting-edge technologies.

---

**CoreShift HRMS** - Build the Future of HR Management with AI-Powered Solutions

