# Cursor Prompt: FinTech NeoBank

Build a complete RBI-compliant neobanking platform with digital banking services, UPI integration, account management, and financial analytics.

## PROJECT OVERVIEW
Create a complete neobanking platform with RBI compliance, offering digital banking services, UPI integration, account management, and financial analytics. Implement strict security measures and compliance checks.

## TECH STACK
- **Mobile**: Flutter (iOS & Android)
- **Backend**: Node.js, Python (FastAPI for banking APIs)
- **Database**: PostgreSQL (accounts), Redis (sessions, cache)
- **Banking APIs**: UPI, NEFT, RTGS integration
- **Security**: OAuth 2.0, JWT, RSA encryption, Biometric
- **Blockchain**: Optional transaction ledger
- **Compliance**: RBI-compliant infrastructure
- **Cloud**: AWS (India region for data localization)
- **Notifications**: FCM, APNS, SMS

## CORE FEATURES TO IMPLEMENT

### 1. User Onboarding
- Registration with KYC verification
- Aadhaar verification
- PAN verification
- Document upload
- Video KYC (optional)
- Account creation
- Email/phone verification
- Biometric setup

### 2. Account Management
- Digital account opening
- Account types (Savings, Current)
- Account details
- Account statements
- Transaction history
- Account settings
- Beneficiary management
- Account closure

### 3. UPI Integration
- UPI ID creation
- Send money via UPI
- Request money via UPI
- UPI QR code generation
- Scan & pay
- UPI transaction history
- UPI PIN management
- UPI settings

### 4. Money Transfers
- NEFT transfers
- RTGS transfers
- IMPS transfers
- UPI transfers
- Bank transfers
- Transfer limits
- Transfer scheduling
- Recurring transfers

### 5. Bill Payments
- Utility bill payments
- Mobile recharge
- DTH recharge
- Electricity bills
- Water bills
- Gas bills
- Insurance premiums
- Credit card payments
- Bill reminders
- Auto-pay setup

### 6. Cards Management
- Virtual debit card
- Physical debit card request
- Card activation
- Card blocking/unblocking
- Card PIN change
- Card limits
- Card transactions
- Card controls

### 7. Investment Options
- Fixed Deposits (FD)
- Recurring Deposits (RD)
- Mutual Funds
- Stocks (optional)
- Gold investments
- Investment portfolio
- Investment analytics

### 8. Financial Analytics
- Spending analysis
- Category-wise expenses
- Income tracking
- Budget management
- Savings goals
- Financial insights
- Reports and charts
- Export statements

### 9. Security Features
- Multi-factor authentication (MFA)
- Biometric login (fingerprint, face ID)
- Transaction PIN
- OTP verification
- Device management
- Suspicious activity alerts
- Transaction limits
- Security settings

### 10. Notifications
- Transaction alerts
- Payment confirmations
- Bill reminders
- Security alerts
- Account updates
- Promotional notifications
- Push notifications
- Email notifications
- SMS notifications

### 11. Compliance & Reporting
- KYC status
- Transaction reporting
- Tax documents
- Form 16/26AS
- Compliance dashboard
- Regulatory reporting
- Audit logs

### 12. Customer Support
- In-app chat
- FAQ section
- Ticket system
- Callback request
- Branch locator
- Help center

## DATABASE SCHEMA

```sql
-- Users
users (id, email, phone, password_hash, kyc_status, aadhaar_verified, pan_verified, created_at)

-- Accounts
accounts (id, user_id, account_number, ifsc, account_type, balance, status, created_at)

-- Transactions
transactions (id, account_id, type, amount, balance_after, description, reference_number, status, created_at)

-- UPI
upi_accounts (id, user_id, upi_id, vpa, status, created_at)

-- Beneficiaries
beneficiaries (id, user_id, name, account_number, ifsc, bank_name, verified, created_at)

-- Cards
cards (id, account_id, card_number, card_type, status, expiry_date, cvv_hash, created_at)

-- Bills
bills (id, user_id, biller, amount, due_date, paid, paid_at, created_at)

-- Investments
investments (id, user_id, type, amount, returns, status, created_at)

-- Audit Logs
audit_logs (id, user_id, action, resource_type, ip_address, device_info, created_at)
```

## API ENDPOINTS

### Authentication
- POST /api/auth/register
- POST /api/auth/login
- POST /api/auth/verify-otp
- POST /api/auth/biometric-login
- POST /api/auth/logout

### KYC
- POST /api/kyc/verify-aadhaar
- POST /api/kyc/verify-pan
- POST /api/kyc/upload-documents
- GET /api/kyc/status

### Accounts
- GET /api/accounts
- GET /api/accounts/:id
- GET /api/accounts/:id/balance
- GET /api/accounts/:id/statement

### Transactions
- GET /api/transactions
- GET /api/transactions/:id
- POST /api/transactions/transfer
- POST /api/transactions/neft
- POST /api/transactions/rtgs

### UPI
- POST /api/upi/create
- GET /api/upi/account
- POST /api/upi/send
- POST /api/upi/request
- GET /api/upi/qr-code
- GET /api/upi/transactions

### Payments
- POST /api/payments/bill
- GET /api/payments/billers
- POST /api/payments/recharge
- GET /api/payments/history

### Cards
- GET /api/cards
- POST /api/cards/request
- POST /api/cards/:id/block
- POST /api/cards/:id/unblock
- POST /api/cards/:id/pin-change

### Investments
- GET /api/investments
- POST /api/investments/fd
- POST /api/investments/rd
- GET /api/investments/portfolio

### Analytics
- GET /api/analytics/spending
- GET /api/analytics/income
- GET /api/analytics/budget
- GET /api/analytics/insights

## FILE STRUCTURE

```
fintech-neobank/
├── mobile/
│   ├── lib/
│   │   ├── screens/
│   │   │   ├── auth/
│   │   │   ├── dashboard/
│   │   │   ├── accounts/
│   │   │   ├── transactions/
│   │   │   ├── upi/
│   │   │   └── investments/
│   │   ├── services/
│   │   ├── models/
│   │   └── utils/
│   └── pubspec.yaml
├── backend/
│   ├── api/
│   │   ├── routes/
│   │   ├── controllers/
│   │   └── middleware/
│   ├── banking/
│   │   ├── upi/
│   │   ├── neft/
│   │   └── rtgs/
│   ├── security/
│   │   ├── encryption/
│   │   └── authentication/
│   ├── compliance/
│   │   ├── kyc/
│   │   └── reporting/
│   └── server.js
└── infrastructure/
    └── docker-compose.yml
```

## UI/UX REQUIREMENTS

### Design System
- Banking/trustworthy design
- Clean, professional
- Security-focused UI
- Accessible
- Fast and responsive

### Key Screens (Mobile)
1. **Login**: Secure authentication with biometric
2. **Dashboard**: Account balance, quick actions, recent transactions
3. **Accounts**: Account list, details, statements
4. **Send Money**: UPI, bank transfer, beneficiary selection
5. **UPI**: UPI ID, scan & pay, request money
6. **Transactions**: List, filters, details
7. **Bills**: Bill list, payment, history
8. **Investments**: Portfolio, options, details
9. **Analytics**: Spending, charts, insights
10. **Profile**: Settings, security, KYC status

## RBI COMPLIANCE REQUIREMENTS

### KYC Requirements
- ✅ Aadhaar verification
- ✅ PAN verification
- ✅ Address proof
- ✅ Photo verification
- ✅ Video KYC (if required)

### Security Requirements
- ✅ Multi-factor authentication
- ✅ Transaction PIN
- ✅ OTP for transactions
- ✅ Encryption (AES-256)
- ✅ Secure key management
- ✅ Fraud detection
- ✅ Transaction monitoring

### Reporting Requirements
- ✅ Transaction reporting
- ✅ KYC status reporting
- ✅ Suspicious transaction reporting
- ✅ Regulatory compliance
- ✅ Audit logging

### Data Localization
- ✅ Data stored in India
- ✅ RBI-compliant infrastructure
- ✅ Data encryption
- ✅ Access controls

## IMPLEMENTATION STEPS

1. **Setup Project**
   - Initialize Flutter project
   - Setup Node.js backend
   - Configure PostgreSQL
   - Setup AWS (India region)
   - Configure encryption

2. **Authentication & Security**
   - Implement MFA
   - Add biometric login
   - Setup encryption services
   - Implement fraud detection
   - Add audit logging

3. **KYC System**
   - Aadhaar verification API
   - PAN verification API
   - Document upload
   - KYC status tracking

4. **Account Management**
   - Account creation
   - Account details
   - Balance management
   - Statement generation

5. **UPI Integration**
   - UPI API integration
   - UPI ID creation
   - Send/request money
   - QR code generation

6. **Money Transfers**
   - NEFT integration
   - RTGS integration
   - IMPS integration
   - Transfer processing

7. **Bill Payments**
   - Biller integration
   - Payment processing
   - Bill reminders
   - Auto-pay

8. **Cards**
   - Virtual card generation
   - Card management
   - Card controls

9. **Investments**
   - FD/RD options
   - Mutual funds
   - Portfolio tracking

10. **Analytics**
    - Spending analysis
    - Budget management
    - Financial insights

11. **Compliance**
    - Compliance checks
    - Regulatory reporting
    - Audit logging

12. **Testing & Deployment**
    - Security testing
    - Compliance audit
    - Penetration testing
    - Deploy to production

## SECURITY CHECKLIST

- ✅ End-to-end encryption
- ✅ Multi-factor authentication
- ✅ Biometric authentication
- ✅ Transaction PIN
- ✅ OTP verification
- ✅ Fraud detection
- ✅ Transaction monitoring
- ✅ Secure API endpoints
- ✅ PCI DSS compliance
- ✅ Regular security audits

## SUCCESS CRITERIA

- ✅ RBI compliant platform
- ✅ UPI integration
- ✅ Complete banking services
- ✅ Secure transactions
- ✅ Mobile apps (iOS & Android)
- ✅ Financial analytics
- ✅ Production-ready deployment

## ADDITIONAL NOTES

- All banking data must be encrypted
- Implement strict access controls
- Regular security audits
- Compliance with RBI regulations
- Data localization in India
- Comprehensive error handling
- Disaster recovery plan
- 24/7 monitoring

---

**Build this complete RBI-compliant neobanking platform with all banking features, proper security, UPI integration, and production-ready code. Make it enterprise-grade and fully compliant with Indian banking regulations.**

