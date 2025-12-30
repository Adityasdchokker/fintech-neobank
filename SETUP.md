# NeoBank Setup Guide

## Prerequisites

- Node.js 18+ and npm
- PostgreSQL 15+
- Redis 7+
- Flutter 3.0+
- Docker and Docker Compose (optional)

## Backend Setup

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment

```bash
cp .env.example .env
```

Edit `.env` with your configuration:
- Database credentials
- JWT secrets
- Banking API keys
- AWS credentials (for production)

### 3. Setup Database

```bash
# Using Docker Compose
cd infrastructure
docker-compose up -d postgres redis

# Or manually
psql -U postgres -c "CREATE DATABASE neobank;"
psql -U postgres -d neobank -f database/schema.sql
```

### 4. Run Backend

```bash
cd backend
npm run dev
```

Backend will run on `http://localhost:3000`

## Mobile App Setup

### 1. Install Flutter Dependencies

```bash
cd mobile
flutter pub get
```

### 2. Configure API URL

Edit `lib/utils/constants.dart`:
```dart
static const String apiBaseUrl = 'http://YOUR_BACKEND_URL/api';
```

### 3. Run Mobile App

```bash
# iOS
flutter run -d ios

# Android
flutter run -d android
```

## Docker Setup (Recommended)

### Start All Services

```bash
cd infrastructure
docker-compose up -d
```

This will start:
- PostgreSQL database
- Redis cache
- Backend API

### Stop Services

```bash
docker-compose down
```

## API Testing

### Health Check

```bash
curl http://localhost:3000/health
```

### Register User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "phone": "9876543210",
    "password": "SecurePass123!",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "SecurePass123!"
  }'
```

## Security Checklist

- [ ] Change all default passwords
- [ ] Generate strong JWT secrets
- [ ] Configure encryption keys
- [ ] Setup SSL/TLS certificates
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Setup firewall rules
- [ ] Enable audit logging
- [ ] Configure backup strategy

## Production Deployment

### AWS Setup (India Region)

1. Create RDS PostgreSQL instance (ap-south-1)
2. Create ElastiCache Redis instance
3. Deploy backend to EC2/ECS
4. Configure CloudFront for CDN
5. Setup CloudWatch for monitoring
6. Configure IAM roles and policies

### Environment Variables

Ensure all production environment variables are set:
- Database connection strings
- Redis connection strings
- JWT secrets
- Encryption keys
- Banking API credentials
- AWS credentials
- FCM/APNS keys

## Troubleshooting

### Database Connection Issues

- Check PostgreSQL is running
- Verify connection string in `.env`
- Check firewall rules

### Redis Connection Issues

- Verify Redis is running
- Check connection string
- Test with `redis-cli ping`

### Mobile App Issues

- Check API URL configuration
- Verify backend is accessible
- Check network permissions

## Support

For issues and questions, please contact the development team.

