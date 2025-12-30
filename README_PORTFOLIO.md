# NeoBank - RBI Compliant Banking Platform

**Developed by: Aditya Kumar**

A complete neobanking platform with RBI compliance, offering digital banking services, UPI integration, account management, and financial analytics.

## 🎯 Project Overview

This project demonstrates a full-stack neobanking solution built with modern technologies, featuring comprehensive security measures and RBI compliance.

## 🚀 Quick Start (For Screenshots)

### Mobile App Only (Fastest)
```bash
cd mobile
flutter pub get
flutter run
```

### Full Setup
1. Start database: `cd infrastructure && docker-compose up -d postgres redis`
2. Start backend: `cd backend && npm install && npm run dev`
3. Run mobile: `cd mobile && flutter pub get && flutter run`

## 📱 Features

- ✅ User Authentication (JWT, Biometric)
- ✅ KYC Verification (Aadhaar, PAN)
- ✅ Account Management
- ✅ UPI Integration
- ✅ Money Transfers (NEFT, RTGS, IMPS)
- ✅ Transaction History
- ✅ Financial Analytics
- ✅ Security & Compliance

## 💻 Tech Stack

- **Mobile**: Flutter (iOS & Android)
- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **Cache**: Redis
- **Security**: JWT, AES-256 Encryption

## 📸 Screenshots Available

1. Login Screen with Biometric Auth
2. Dashboard with Account Overview
3. Profile Screen (shows developer: Aditya Kumar)
4. Accounts Management
5. UPI Features
6. Transaction History

## 📁 Project Structure

```
fintech-neobank/
├── mobile/          # Flutter mobile app
├── backend/        # Node.js API
├── infrastructure/ # Docker & database
└── docs/           # Documentation
```

## 🔐 Security Features

- JWT Authentication
- Transaction PIN Protection
- Biometric Authentication
- AES-256 Encryption
- Audit Logging
- Rate Limiting

## 📝 Documentation

- `START_HERE.md` - Quick setup guide
- `QUICK_START.md` - Detailed setup instructions
- `SETUP.md` - Complete setup guide
- `PORTFOLIO_NOTES.md` - Portfolio showcase notes

## 👨‍💻 Developer

**Aditya Kumar**

This project showcases:
- Full-stack development skills
- Banking/fintech domain expertise
- Security best practices
- Modern UI/UX design
- API architecture

## 📄 License

ISC

---

**Ready for portfolio showcase!** 🚀

