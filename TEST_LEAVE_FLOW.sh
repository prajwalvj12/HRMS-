#!/bin/bash

echo "🧪 Testing Leave Request Flow"
echo "============================="
echo ""

# Test backend health
echo "1. Testing backend..."
curl -s http://localhost:5000/health > /dev/null 2>&1
if [ $? -eq 0 ]; then
    echo "✅ Backend is running"
else
    echo "❌ Backend is NOT running! Start it first."
    exit 1
fi

# Check database
echo ""
echo "2. Checking database..."
USER_COUNT=$(sqlite3 backend/dev.db "SELECT COUNT(*) FROM User;" 2>/dev/null)
LEAVE_COUNT=$(sqlite3 backend/dev.db "SELECT COUNT(*) FROM Leave;" 2>/dev/null)

echo "   • Users in database: $USER_COUNT"
echo "   • Leave requests: $LEAVE_COUNT"

if [ "$USER_COUNT" -eq "0" ]; then
    echo ""
    echo "⚠️  No users found! You need to:"
    echo "   1. Sign up at http://localhost:3000/auth/signup"
    echo "   2. Create both Employee and Manager accounts"
fi

# Check leave endpoint
echo ""
echo "3. Testing leave API endpoint..."
RESPONSE=$(curl -s http://localhost:5000/api/leaves/pending-approvals \
  -H "Authorization: Bearer dummy" 2>&1)

if [[ $RESPONSE == *"Unauthorized"* ]] || [[ $RESPONSE == *"jwt"* ]]; then
    echo "✅ Leave API endpoint is working (auth required)"
else
    echo "❌ Leave API might have issues"
fi

echo ""
echo "============================="
echo "📝 INSTRUCTIONS TO TEST:"
echo ""
echo "1. USE TWO DIFFERENT BROWSERS:"
echo "   • Chrome → Employee account"
echo "   • Firefox/Safari → Manager account"
echo ""
echo "2. IN CHROME (Employee):"
echo "   • Sign up: http://localhost:3000/auth/signup"
echo "   • Select role: EMPLOYEE"
echo "   • Go to Leaves → Apply Leave"
echo ""
echo "3. IN FIREFOX (Manager):"
echo "   • Sign up: http://localhost:3000/auth/signup"
echo "   • Select role: MANAGER"
echo "   • Dashboard should show pending approval"
echo ""
echo "⚠️  IMPORTANT: Different browsers = Different sessions!"
echo "============================="
