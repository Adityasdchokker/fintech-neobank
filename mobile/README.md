# NeoBank Mobile App

Flutter mobile application for RBI-compliant neobanking platform.

## Features

- ✅ User Authentication (Login, Register, Biometric)
- ✅ Dashboard with Account Overview
- ✅ Account Management
- ✅ UPI Integration (Send, Request, QR Code)
- ✅ Transaction History
- ✅ Bill Payments
- ✅ Cards Management
- ✅ Investments
- ✅ Financial Analytics
- ✅ Notifications
- ✅ Customer Support

## Screens

### Authentication
- Splash Screen
- Login Screen
- Register Screen
- OTP Verification

### Main
- Dashboard
- Accounts
- UPI
- Transactions
- Profile

## Setup

1. Install Flutter dependencies:
```bash
flutter pub get
```

2. Configure API URL in `lib/utils/constants.dart`

3. Run the app:
```bash
flutter run
```

## Dependencies

- `provider` - State management
- `dio` - HTTP client
- `flutter_secure_storage` - Secure storage
- `local_auth` - Biometric authentication
- `qr_flutter` - QR code generation
- `fl_chart` - Charts and analytics

## Build

### Android
```bash
flutter build apk --release
```

### iOS
```bash
flutter build ios --release
```

## License

ISC

