# NeoBank Backend API

RBI-compliant neobanking backend API built with Node.js and Express.

## Features

- ✅ User Authentication (JWT, MFA, Biometric)
- ✅ KYC Verification (Aadhaar, PAN, Documents)
- ✅ Account Management
- ✅ UPI Integration
- ✅ Money Transfers (NEFT, RTGS, IMPS)
- ✅ Bill Payments
- ✅ Cards Management
- ✅ Investments (FD, RD)
- ✅ Financial Analytics
- ✅ Audit Logging
- ✅ RBI Compliance

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/biometric-login` - Biometric login
- `POST /api/auth/logout` - Logout

### KYC
- `POST /api/kyc/verify-aadhaar` - Verify Aadhaar
- `POST /api/kyc/verify-pan` - Verify PAN
- `POST /api/kyc/upload-documents` - Upload documents
- `GET /api/kyc/status` - Get KYC status

### Accounts
- `GET /api/accounts` - Get all accounts
- `POST /api/accounts/create` - Create account
- `GET /api/accounts/:id` - Get account details
- `GET /api/accounts/:id/balance` - Get balance
- `GET /api/accounts/:id/statement` - Get statement

### Transactions
- `GET /api/transactions` - Get transactions
- `POST /api/transactions/transfer` - Internal transfer
- `POST /api/transactions/neft` - NEFT transfer
- `POST /api/transactions/rtgs` - RTGS transfer
- `POST /api/transactions/imps` - IMPS transfer

### UPI
- `POST /api/upi/create` - Create UPI account
- `GET /api/upi/account` - Get UPI account
- `POST /api/upi/send` - Send money via UPI
- `POST /api/upi/request` - Request money via UPI
- `GET /api/upi/qr-code` - Generate QR code
- `GET /api/upi/transactions` - Get UPI transactions

## Security

- JWT-based authentication
- Bcrypt password hashing
- AES-256 encryption for sensitive data
- Transaction PIN protection
- OTP verification
- Rate limiting
- Audit logging
- CORS protection
- Helmet security headers

## Database

PostgreSQL with comprehensive schema including:
- Users and authentication
- Accounts and transactions
- UPI accounts and transactions
- Cards and beneficiaries
- Investments and bills
- Audit logs and notifications

## Running

```bash
npm install
npm run dev
```

## Testing

```bash
npm test
```

## License

ISC

