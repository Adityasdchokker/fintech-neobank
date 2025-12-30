# 🏦 NeoBank - RBI Compliant Banking Platform

[![Flutter](https://img.shields.io/badge/Flutter-3.0+-02569B?logo=flutter)](https://flutter.dev)
[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js)](https://nodejs.org)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15+-316192?logo=postgresql)](https://www.postgresql.org)
[![License](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

A complete **RBI-compliant neobanking platform** with digital banking services, UPI integration, account management, and financial analytics. Built with Flutter for mobile and Node.js for backend, featuring comprehensive security measures and compliance checks.

**Developed by: [Aditya Kumar](https://github.com/Adityasdchokker)**

## ✨ Features

### 🔐 Authentication & Security
- Multi-factor authentication (MFA)
- Biometric login (Fingerprint, Face ID)
- JWT-based authentication
- Transaction PIN protection
- OTP verification
- AES-256 encryption
- Audit logging

### 🏦 Banking Features
- **Account Management**: Digital account opening, balance tracking, statements
- **UPI Integration**: Send/request money, QR code generation, transaction history
- **Money Transfers**: NEFT, RTGS, IMPS, internal transfers
- **Bill Payments**: Utility bills, mobile/DTH recharge, auto-pay
- **Cards Management**: Virtual/physical cards, PIN management, controls
- **Investments**: Fixed Deposits (FD), Recurring Deposits (RD), Mutual Funds
- **Financial Analytics**: Spending analysis, budget management, insights

### 📱 Mobile App
- Beautiful Material Design 3 UI
- Cross-platform (iOS & Android)
- Offline support
- Push notifications
- Biometric authentication

### 🏛️ RBI Compliance
- KYC verification (Aadhaar, PAN, Documents)
- AML compliance
- Transaction reporting
- Data localization (India)
- Regulatory compliance

## 🛠️ Tech Stack

### Frontend
- **Flutter** - Cross-platform mobile development
- **Material Design 3** - Modern UI components
- **Provider** - State management
- **Dio** - HTTP client

### Backend
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **PostgreSQL** - Primary database
- **Redis** - Caching & sessions
- **JWT** - Authentication
- **Bcrypt** - Password hashing

### Infrastructure
- **Docker** - Containerization
- **AWS** - Cloud hosting (India region)
- **PostgreSQL** - Database
- **Redis** - Cache layer

## 📁 Project Structure

```
fintech-neobank/
├── mobile/                    # Flutter Mobile App
│   ├── lib/
│   │   ├── screens/          # UI Screens
│   │   ├── services/         # API Services
│   │   ├── models/           # Data Models
│   │   └── utils/            # Utilities
│   └── pubspec.yaml
├── backend/                   # Node.js Backend
│   ├── api/
│   │   ├── routes/           # API Routes
│   │   ├── controllers/     # Business Logic
│   │   └── middleware/      # Auth, Validation
│   ├── config/              # Database, Redis
│   ├── utils/               # Helpers, Encryption
│   └── server.js
├── infrastructure/           # Docker & Infrastructure
│   ├── database/
│   │   └── schema.sql       # PostgreSQL Schema
│   └── docker-compose.yml
└── docs/                     # Documentation
```

## 🚀 Quick Start

### Prerequisites
- Node.js 18+
- Flutter 3.0+
- PostgreSQL 15+
- Redis 7+
- Docker (optional)

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/Adityasdchokker/fintech-neobank.git
cd fintech-neobank
```

2. **Setup Backend**
```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your configuration
npm run dev
```

3. **Setup Mobile App**
```bash
cd mobile
flutter pub get
flutter run
```

4. **Setup Database (Docker)**
```bash
cd infrastructure
docker-compose up -d postgres redis
```

## 📖 Documentation

- [Setup Guide](SETUP.md) - Complete setup instructions
- [Quick Start](QUICK_START.md) - Quick setup for development
- [API Documentation](backend/README.md) - Backend API docs
- [Mobile App Guide](mobile/README.md) - Flutter app documentation

## 🔑 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/biometric-login` - Biometric login

### Accounts
- `GET /api/accounts` - Get all accounts
- `POST /api/accounts/create` - Create account
- `GET /api/accounts/:id/balance` - Get balance

### UPI
- `POST /api/upi/create` - Create UPI account
- `POST /api/upi/send` - Send money via UPI
- `GET /api/upi/qr-code` - Generate QR code

### Transactions
- `POST /api/transactions/transfer` - Internal transfer
- `POST /api/transactions/neft` - NEFT transfer
- `POST /api/transactions/rtgs` - RTGS transfer

[View all API endpoints →](backend/README.md)

## 🔒 Security

- ✅ JWT authentication with refresh tokens
- ✅ Bcrypt password hashing (12 rounds)
- ✅ AES-256-GCM encryption for sensitive data
- ✅ Transaction PIN protection
- ✅ OTP verification
- ✅ Rate limiting
- ✅ CORS protection
- ✅ Input validation
- ✅ SQL injection protection
- ✅ Audit logging

## 📊 Database Schema

20+ tables including:
- Users & Authentication
- Accounts & Transactions
- UPI Accounts & Transactions
- Beneficiaries
- Cards & Card Transactions
- Bills & Payments
- Investments (FD, RD)
- Budgets & Savings Goals
- Audit Logs

[View complete schema →](infrastructure/database/schema.sql)

## 🧪 Testing

```bash
# Backend tests
cd backend
npm test

# Mobile app tests
cd mobile
flutter test
```

## 📸 Screenshots

### Mobile App
- Login Screen with Biometric Auth
- Dashboard with Account Overview
- Profile Screen
- UPI Payment Interface
- Transaction History

## 🤝 Contributing

This is a portfolio project. For questions or feedback, please open an issue.

## 📄 License

ISC License

## 👨‍💻 Developer

**Aditya Kumar**

- GitHub: [@Adityasdchokker](https://github.com/Adityasdchokker)
- Email: adityachhoker10@gmail.com

## 🙏 Acknowledgments

- RBI guidelines for compliance requirements
- Flutter and Node.js communities
- Banking API providers

---

⭐ **Star this repo if you find it useful!**
