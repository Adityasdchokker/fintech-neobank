# 🚀 Start Here - Quick Setup for Screenshots

**Developed by: Aditya Kumar**

This guide will help you quickly run the project to take screenshots for your portfolio.

## ⚡ Quick Start (For Screenshots)

### Option 1: Just Run Mobile App (Fastest for Screenshots)

If you just need UI screenshots:

```bash
cd mobile
flutter pub get
flutter run
```

The app will show all screens even without backend connection.

### Option 2: Full Setup (Backend + Mobile)

1. **Start Database** (if you have Docker):
```bash
cd infrastructure
docker-compose up -d postgres redis
```

2. **Start Backend**:
```bash
cd backend
npm install
npm run dev
```

3. **Run Mobile App**:
```bash
cd mobile
flutter pub get
flutter run
```

## 📸 Screenshots to Take

1. **Login Screen** - Clean login with biometric option
2. **Dashboard** - Account overview with balance card
3. **Profile Screen** - Shows "Aditya Kumar" as developer
4. **Accounts** - Account management screen
5. **UPI** - UPI features screen
6. **Transactions** - Transaction history

## 📱 Mobile App Features

- ✅ Beautiful Material Design 3 UI
- ✅ Profile screen showing "Aditya Kumar"
- ✅ Dashboard with account balance
- ✅ Navigation between all screens
- ✅ Biometric authentication option
- ✅ Professional banking UI

## 🔧 Troubleshooting

### If Flutter gives errors:
```bash
flutter clean
flutter pub get
flutter run
```

### If Backend won't start:
- Make sure PostgreSQL is running
- Check `.env` file exists in `backend/` folder
- Port 3000 should be free

### If Database connection fails:
- Start PostgreSQL: `docker-compose up -d postgres` (in infrastructure folder)
- Or install PostgreSQL locally and create database `neobank`

## 📝 Notes

- All code is ready for GitHub
- Profile shows "Aditya Kumar" as developer
- No sensitive data in code
- Professional UI ready for portfolio

## 🎯 For Portfolio

The project demonstrates:
- Full-stack development (Node.js + Flutter)
- Banking/fintech domain expertise
- RBI compliance understanding
- Modern UI/UX design
- Security best practices
- API design and architecture

---

**Ready to showcase your skills!** 🚀

