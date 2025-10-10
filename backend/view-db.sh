#!/bin/bash

# Quick Database Viewer for HRMS
# Usage: ./view-db.sh [table_name]

DB_PATH="prisma/dev.db"

if [ "$1" == "" ]; then
    echo "==================================="
    echo "  HRMS Database Quick View"
    echo "==================================="
    echo ""
    
    echo "📊 Tables:"
    sqlite3 $DB_PATH ".tables"
    echo ""
    
    echo "👥 Users Summary:"
    sqlite3 $DB_PATH -header -column "SELECT role, COUNT(*) as count FROM User GROUP BY role;"
    echo ""
    
    echo "📝 Leaves Summary:"
    sqlite3 $DB_PATH -header -column "SELECT status, COUNT(*) as count FROM Leave GROUP BY status;"
    echo ""
    
    echo "🎯 Goals Summary:"
    sqlite3 $DB_PATH -header -column "SELECT status, COUNT(*) as count FROM Goal GROUP BY status;"
    echo ""
    
    echo "Available commands:"
    echo "  ./view-db.sh users       - View all users"
    echo "  ./view-db.sh leaves      - View all leaves"
    echo "  ./view-db.sh goals       - View all goals"
    echo "  ./view-db.sh teams       - View team structure"
    echo "  ./view-db.sh pending     - View pending approvals"
    echo ""
    
elif [ "$1" == "users" ]; then
    echo "👥 All Users:"
    sqlite3 $DB_PATH -header -column "SELECT firstName, lastName, role, employeeId, email, department FROM User ORDER BY role, firstName;"
    
elif [ "$1" == "leaves" ]; then
    echo "📝 All Leaves:"
    sqlite3 $DB_PATH -header -column "SELECT l.id, l.type, l.status, l.startDate, l.endDate, l.days, u.firstName || ' ' || u.lastName as Employee FROM Leave l JOIN User u ON l.userId = u.id ORDER BY l.createdAt DESC LIMIT 20;"
    
elif [ "$1" == "goals" ]; then
    echo "🎯 All Goals:"
    sqlite3 $DB_PATH -header -column "SELECT g.title, g.status, g.dueDate, u.firstName || ' ' || u.lastName as Employee, m.firstName || ' ' || m.lastName as Manager FROM Goal g JOIN User u ON g.userId = u.id JOIN User m ON g.managerId = m.id ORDER BY g.createdAt DESC;"
    
elif [ "$1" == "teams" ]; then
    echo "👨‍💼 Team Structure:"
    sqlite3 $DB_PATH -header -column "SELECT u.firstName || ' ' || u.lastName as Employee, u.role, u.employeeId, COALESCE(m.firstName || ' ' || m.lastName, 'No Manager') as Manager FROM User u LEFT JOIN User m ON u.reportingManagerId = m.id ORDER BY Manager, u.role;"
    
elif [ "$1" == "pending" ]; then
    echo "⏳ Pending Approvals:"
    sqlite3 $DB_PATH -header -column "SELECT l.type, l.startDate, l.endDate, l.days, u.firstName || ' ' || u.lastName as Employee, m.firstName || ' ' || m.lastName as Manager FROM Leave l JOIN User u ON l.userId = u.id LEFT JOIN User m ON u.reportingManagerId = m.id WHERE l.status = 'PENDING';"
    
else
    echo "❌ Unknown command: $1"
    echo "Available commands: users, leaves, goals, teams, pending"
fi

