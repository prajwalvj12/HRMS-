#!/bin/bash

# CoreShift HRMS - Development Startup Script
# This script helps start all services in development mode

echo "🚀 CoreShift HRMS - Starting Development Environment"
echo "=================================================="
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if services are installed
echo "📋 Checking prerequisites..."

# Check Node.js
if ! command -v node &> /dev/null; then
    echo -e "${RED}❌ Node.js is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Node.js $(node --version)${NC}"

# Check Python
if ! command -v python3 &> /dev/null; then
    echo -e "${RED}❌ Python3 is not installed${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Python $(python3 --version)${NC}"

# Check PostgreSQL
if ! command -v psql &> /dev/null; then
    echo -e "${YELLOW}⚠️  PostgreSQL not found. Please install and start PostgreSQL${NC}"
fi

# Check Redis
if ! command -v redis-cli &> /dev/null; then
    echo -e "${YELLOW}⚠️  Redis not found. Backend queue features will be limited${NC}"
fi

echo ""
echo "🔧 Setting up environment..."

# Backend setup
if [ ! -f "backend/.env" ]; then
    echo -e "${YELLOW}⚠️  Backend .env not found. Please create it from .env.example${NC}"
fi

# Frontend setup
if [ ! -f "frontend/.env.local" ]; then
    echo -e "${YELLOW}⚠️  Frontend .env.local not found. Please create it from .env.example${NC}"
fi

# AI Services setup
if [ ! -f "ai-services/.env" ]; then
    echo -e "${YELLOW}⚠️  AI Services .env not found. Please create it from .env.example${NC}"
fi

echo ""
echo "📦 Installing dependencies (if needed)..."

# Install backend dependencies
if [ ! -d "backend/node_modules" ]; then
    echo "Installing backend dependencies..."
    cd backend && npm install && cd ..
fi

# Install frontend dependencies
if [ ! -d "frontend/node_modules" ]; then
    echo "Installing frontend dependencies..."
    cd frontend && npm install && cd ..
fi

# Setup Python virtual environment
if [ ! -d "ai-services/venv" ]; then
    echo "Setting up Python virtual environment..."
    cd ai-services && python3 -m venv venv && cd ..
fi

echo ""
echo "🚀 Starting services..."
echo ""
echo -e "${GREEN}Services will be available at:${NC}"
echo "  Frontend:    http://localhost:3000"
echo "  Backend API: http://localhost:5000"
echo "  AI Services: http://localhost:8000"
echo ""
echo -e "${YELLOW}Press Ctrl+C to stop all services${NC}"
echo ""

# Function to cleanup on exit
cleanup() {
    echo ""
    echo "🛑 Stopping all services..."
    kill $(jobs -p) 2>/dev/null
    echo "✅ All services stopped"
    exit 0
}

trap cleanup INT TERM

# Start Backend
echo "📡 Starting Backend API..."
cd backend && npm run dev > ../logs/backend.log 2>&1 &
BACKEND_PID=$!
cd ..

# Start Frontend
echo "🎨 Starting Frontend..."
cd frontend && npm run dev > ../logs/frontend.log 2>&1 &
FRONTEND_PID=$!
cd ..

# Start AI Services
echo "🤖 Starting AI Services..."
cd ai-services && source venv/bin/activate && python main.py > ../logs/ai-services.log 2>&1 &
AI_PID=$!
cd ..

echo ""
echo -e "${GREEN}✅ All services started!${NC}"
echo ""
echo "View logs in real-time:"
echo "  Backend:     tail -f logs/backend.log"
echo "  Frontend:    tail -f logs/frontend.log"
echo "  AI Services: tail -f logs/ai-services.log"
echo ""

# Keep script running
wait
