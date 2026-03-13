import nodemailer from 'nodemailer'

const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com'
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '465')
const SMTP_USER = process.env.SMTP_USER || ''
const SMTP_PASS = process.env.SMTP_PASS || ''
const SMTP_FROM = process.env.SMTP_FROM || 'Coin Toss <no-reply@yourdomain.com>'

let transporter: nodemailer.Transporter | null = null

/**
 * Initialize SMTP transporter
 */
function getTransporter(): nodemailer.Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: SMTP_HOST,
      port: SMTP_PORT,
      secure: SMTP_PORT === 465,
      auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
      },
    })
  }
  return transporter
}

/**
 * Send OTP email for email verification
 */
export async function sendVerificationOtp(email: string, otp: string): Promise<void> {
  const transporter = getTransporter()

  // DEBUG: Log OTP to console for critical fallback
  console.log('\n================================================================');
  console.log(`🔐 DEBUG OTP for ${email}: ${otp}`);
  console.log('================================================================\n');

  const mailOptions = {
    from: SMTP_FROM,
    to: email,
    subject: 'Verify Your Email - Coin Toss Game',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px dashed #667eea; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #667eea; letter-spacing: 8px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🎲 Coin Toss Game</h1>
            </div>
            <div class="content">
              <h2>Verify Your Email Address</h2>
              <p>Thank you for signing up! Please verify your email address by entering the OTP below:</p>
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
              </div>
              <p><strong>This OTP will expire in 10 minutes.</strong></p>
              <p>If you didn't request this verification, please ignore this email.</p>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Coin Toss Game. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Coin Toss Game - Verify Your Email
      
      Thank you for signing up! Please verify your email address by entering the OTP below:
      
      ${otp}
      
      This OTP will expire in 10 minutes.
      
      If you didn't request this verification, please ignore this email.
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log(`✅ Email sent to ${email}`)
  } catch (error) {
    console.warn(`⚠️ Failed to send email to ${email}. This is expected if SMTP is not configured.`)
    console.error('SMTP Error:', error)
    // Non-blocking failure - OTP is already logged to console
  }
}

/**
 * Send OTP email for password reset
 */
export async function sendPasswordResetOtp(email: string, otp: string): Promise<void> {
  const transporter = getTransporter()

  // DEBUG: Log OTP to console for critical fallback
  console.log('\n================================================================');
  console.log(`🔐 DEBUG PASSWORD RESET OTP for ${email}: ${otp}`);
  console.log('================================================================\n');

  const mailOptions = {
    from: SMTP_FROM,
    to: email,
    subject: 'Reset Your Password - Coin Toss Game',
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
            .container { max-width: 600px; margin: 0 auto; padding: 20px; }
            .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 30px; text-align: center; border-radius: 10px 10px 0 0; }
            .content { background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px; }
            .otp-box { background: white; border: 2px dashed #f5576c; padding: 20px; text-align: center; margin: 20px 0; border-radius: 8px; }
            .otp-code { font-size: 32px; font-weight: bold; color: #f5576c; letter-spacing: 8px; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .warning { background: #fff3cd; border-left: 4px solid #ffc107; padding: 12px; margin: 20px 0; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Password Reset</h1>
            </div>
            <div class="content">
              <h2>Reset Your Password</h2>
              <p>You requested to reset your password. Please enter the OTP below to proceed:</p>
              <div class="otp-box">
                <div class="otp-code">${otp}</div>
              </div>
              <div class="warning">
                <p><strong>⚠️ Security Notice:</strong> This OTP will expire in 10 minutes. If you didn't request a password reset, please ignore this email and your password will remain unchanged.</p>
              </div>
            </div>
            <div class="footer">
              <p>© ${new Date().getFullYear()} Coin Toss Game. All rights reserved.</p>
            </div>
          </div>
        </body>
      </html>
    `,
    text: `
      Coin Toss Game - Reset Your Password
      
      You requested to reset your password. Please enter the OTP below to proceed:
      
      ${otp}
      
      This OTP will expire in 10 minutes.
      
      If you didn't request a password reset, please ignore this email and your password will remain unchanged.
    `,
  }

  try {
    await transporter.sendMail(mailOptions)
    console.log(`✅ Password reset email sent to ${email}`)
  } catch (error) {
    console.warn(`⚠️ Failed to send password reset email to ${email}.`)
    console.error('SMTP Error:', error)
  }
}
