#!/bin/bash

echo "========================================"
echo "NeoBank - Local Development Setup"
echo "Developed by: Aditya Kumar"
echo "========================================"
echo ""

echo "Starting PostgreSQL and Redis with Docker..."
cd infrastructure
docker-compose up -d postgres redis
echo "Waiting for services to start..."
sleep 10

echo ""
echo "Setting up database..."
docker exec -i neobank-postgres psql -U postgres -d neobank < database/schema.sql 2>/dev/null || echo "Note: Database might already be initialized"

echo ""
echo "Starting Backend Server..."
cd ../backend
npm run dev &
BACKEND_PID=$!

echo ""
echo "Backend is starting on http://localhost:3000"
echo ""
echo "To run the mobile app:"
echo "  cd mobile"
echo "  flutter pub get"
echo "  flutter run"
echo ""
echo "Press Ctrl+C to stop all services"

wait $BACKEND_PID

