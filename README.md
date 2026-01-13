# 🎲 Coin Toss Game

A production-ready **Coin Toss Game** web application with **Email/Password authentication**, **SMTP OTP verification**, **Forgot Password** functionality, and **Remember Me** session controls.

## Features

### 🎮 Game Features
- **Customizable Coin Sides**: Edit labels, emojis, and descriptions for Side A and Side B
- **Player Management**: Set custom names for Player 1 and Player 2
- **Fair Randomness**: Uses `crypto.randomInt` for cryptographically secure coin tosses
- **Toss History**: View last 10 toss results with timestamps
- **Coin Animation**: Smooth flip animation on toss
- **Local Storage**: Game state persists across sessions

### 🔐 Authentication Features
- **Email/Password Signup & Login**
- **SMTP OTP Verification**: 6-digit OTP sent via email
- **Forgot Password**: Password reset via SMTP OTP
- **Remember Me**: 
  - Unchecked: 2-hour session
  - Checked: 30-day session
- **Rate Limiting**: Protection against brute-force attacks
- **Secure Sessions**: JWT stored in HttpOnly cookies

### 🛡️ Security Features
- Password hashing with bcrypt (10+ salt rounds)
- OTP hashing (never stored in plaintext)
- OTP expiry (10 minutes)
- Max OTP attempts (5)
- Resend cooldown (60 seconds)
- Max resends per hour (5)
- Rate limiting for login/reset requests
- Secure cookie settings (HttpOnly, Secure in production, SameSite=Lax)

## Tech Stack

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS
- **Backend**: Next.js Route Handlers
- **Database**: PostgreSQL + Prisma ORM
- **Authentication**: JWT + bcrypt
- **Email**: Nodemailer (SMTP)
- **Validation**: Zod
- **Testing**: Jest

## Prerequisites

- Node.js 18+ and npm/yarn
- PostgreSQL database
- SMTP email account (Gmail, SendGrid, etc.)

## Setup Instructions

### 1. Clone and Install

```bash
# Install dependencies
npm install
```

### 2. Environment Variables

Create a `.env` file in the root directory:

```bash
cp .env.example .env
```

Edit `.env` with your configuration:

```env
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/coin_toss_game?schema=public"

# JWT Secret (generate a strong random string)
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"

# SMTP Configuration
SMTP_HOST="smtp.gmail.com"
SMTP_PORT="465"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
SMTP_FROM="Coin Toss <no-reply@yourdomain.com>"

# Environment
NODE_ENV="development"
```

### 3. Database Setup

```bash
# Generate Prisma Client
npm run db:generate

# Run migrations
npm run db:migrate
```

### 4. Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## SMTP Configuration

### Gmail Setup

1. Enable 2-Step Verification on your Google Account
2. Generate an App Password:
   - Go to Google Account → Security → 2-Step Verification → App passwords
   - Generate a password for "Mail"
3. Use the generated password in `SMTP_PASS`

### Other SMTP Providers

Update the SMTP settings in `.env`:
- **SendGrid**: `SMTP_HOST=smtp.sendgrid.net`, `SMTP_PORT=587`
- **Mailgun**: `SMTP_HOST=smtp.mailgun.org`, `SMTP_PORT=587`
- **AWS SES**: Use your SES SMTP endpoint

## Project Structure

```
├── app/
│   ├── api/auth/          # Authentication API routes
│   ├── game/              # Game page
│   ├── login/             # Login page
│   ├── signup/            # Signup page
│   ├── verify-otp/       # OTP verification page
│   ├── forgot-password/  # Forgot password page
│   └── reset-password/   # Reset password page
├── components/
│   ├── ui/               # Reusable UI components
│   ├── Coin.tsx          # Coin component with animation
│   ├── OtpInput.tsx      # OTP input component
│   └── ...
├── lib/
│   ├── auth.ts           # JWT & session helpers
│   ├── otp.ts            # OTP generation & validation
│   ├── email.ts          # SMTP email sending
│   ├── rateLimit.ts      # Rate limiting logic
│   └── prisma.ts         # Prisma client
├── prisma/
│   └── schema.prisma     # Database schema
├── __tests__/            # Test files
└── middleware.ts         # Route protection middleware
```

## API Endpoints

### Authentication

- `POST /api/auth/signup` - Create new account
- `POST /api/auth/login` - Login with email/password
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/resend-otp` - Resend OTP
- `POST /api/auth/logout` - Logout
- `GET /api/auth/me` - Get current user

### Password Reset

- `POST /api/auth/forgot-password` - Request password reset OTP
- `POST /api/auth/reset-password` - Reset password with OTP

## Testing

Run tests:

```bash
npm test
```

Test coverage includes:
- OTP generation and validation
- Coin toss randomness (crypto-based)
- Reset password OTP purpose separation

## Security Best Practices

1. **Never commit `.env` file** - It's in `.gitignore`
2. **Use strong JWT_SECRET** - Generate with: `openssl rand -base64 32`
3. **Use App Passwords** - Don't use your main email password for SMTP
4. **Enable HTTPS in production** - Required for Secure cookies
5. **Rate limit in production** - Consider Redis for distributed rate limiting
6. **Monitor OTP attempts** - Watch for abuse patterns

## Database Schema

### User
- `id`: Unique identifier
- `email`: Unique email address
- `passwordHash`: Bcrypt hashed password
- `isVerified`: Email verification status
- `createdAt`, `updatedAt`: Timestamps

### OtpToken
- `id`: Unique identifier
- `userId`: Foreign key to User
- `purpose`: VERIFY_EMAIL or RESET_PASSWORD
- `otpHash`: Bcrypt hashed OTP
- `expiresAt`: OTP expiry time
- `attempts`: Verification attempts count
- `lastSentAt`: Last OTP send time
- `resendCountWindowStart`: Resend count window start
- `resendCount`: Resend count in current window

### LoginAttempt
- `id`: Unique identifier
- `email`: User email
- `ip`: IP address (optional)
- `attempts`: Failed login attempts
- `lockedUntil`: Lockout expiry time

## Development

### Database Studio

View and edit database records:

```bash
npm run db:studio
```

### Build for Production

```bash
npm run build
npm start
```

## Troubleshooting

### SMTP Not Working

1. Check SMTP credentials in `.env`
2. Verify SMTP port (587 for TLS, 465 for SSL)
3. Check firewall/network restrictions
4. For Gmail, ensure App Password is used (not regular password)

### Database Connection Issues

1. Verify PostgreSQL is running
2. Check `DATABASE_URL` format
3. Ensure database exists: `CREATE DATABASE coin_toss_game;`
4. Run migrations: `npm run db:migrate`

### OTP Not Received

1. Check spam folder
2. Verify SMTP configuration
3. Check server logs for email errors
4. Ensure email address is correct

## License

MIT

## Contributing

Contributions are welcome! Please open an issue or submit a pull request.

---

Built with ❤️ using Next.js, TypeScript, and Tailwind CSS
