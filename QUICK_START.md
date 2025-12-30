# Quick Start Guide - For Screenshots

This guide will help you quickly run the project locally to take screenshots for your portfolio.

## Prerequisites

Make sure you have installed:
- Node.js 18+ (for backend)
- PostgreSQL 15+ (or use Docker)
- Redis (or use Docker)
- Flutter 3.0+ (for mobile app)

## Option 1: Quick Start with Docker (Recommended)

### 1. Start Database and Redis

```bash
cd infrastructure
docker-compose up -d postgres redis
```

Wait for services to start (about 30 seconds).

### 2. Setup Database

```bash
# Connect to PostgreSQL
docker exec -it neobank-postgres psql -U postgres -d neobank

# Or if running locally:
psql -U postgres -d neobank -f infrastructure/database/schema.sql
```

### 3. Start Backend

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your database credentials
npm run dev
```

Backend will run on `http://localhost:3000`

### 4. Run Mobile App

```bash
cd mobile
flutter pub get
flutter run
```

## Option 2: Without Docker

### 1. Install PostgreSQL and Redis locally

### 2. Create Database

```bash
createdb neobank
psql -U postgres -d neobank -f infrastructure/database/schema.sql
```

### 3. Start Backend

```bash
cd backend
npm install
# Create .env file with your database credentials
npm run dev
```

### 4. Run Mobile App

```bash
cd mobile
flutter pub get
flutter run
```

## For Screenshots Only (Minimal Setup)

If you just need screenshots and don't need full functionality:

1. **Backend**: Just start the server (it will show error but API will respond)
2. **Mobile App**: Run Flutter app - it will show UI even without backend connection

### Quick Mobile App Run

```bash
cd mobile
flutter pub get
flutter run
```

The app will show:
- Login screen
- Dashboard
- Profile (showing "Aditya Kumar")
- All navigation screens

## Test Credentials (For Demo)

You can register a new account through the app, or use these test endpoints:

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "aditya@example.com",
    "phone": "9876543210",
    "password": "Test123!@#",
    "firstName": "Aditya",
    "lastName": "Kumar"
  }'
```

## Screenshots to Take

1. **Login Screen** - Shows welcome and biometric option
2. **Dashboard** - Account balance and quick actions
3. **Profile Screen** - Shows "Aditya Kumar" as developer
4. **Accounts Screen** - Account management
5. **UPI Screen** - UPI features
6. **Transactions** - Transaction history

## Troubleshooting

### Backend won't start
- Check if PostgreSQL is running
- Verify database credentials in `.env`
- Check if port 3000 is available

### Mobile app errors
- Run `flutter pub get` again
- Check Flutter version: `flutter --version`
- For iOS: Make sure Xcode is installed
- For Android: Make sure Android Studio is set up

### Database connection errors
- Verify PostgreSQL is running: `pg_isready`
- Check connection string in `.env`
- Make sure database `neobank` exists

## Notes

- The project is configured for local development
- All sensitive data uses environment variables
- Profile screen shows "Aditya Kumar" as the developer
- Ready for GitHub upload (no sensitive data committed)

