const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Simple .env parser
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            let value = match[2].trim();
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            process.env[key] = value;
        }
    });
}

const SMTP_HOST = process.env.SMTP_HOST;
const SMTP_PORT = parseInt(process.env.SMTP_PORT || '465');
const SMTP_USER = process.env.SMTP_USER;
const SMTP_PASS = process.env.SMTP_PASS;

console.log('Testing SMTP Connection...');
console.log(`Host: ${SMTP_HOST}`);
console.log(`Port: ${SMTP_PORT}`);
console.log(`User: ${SMTP_USER}`);

if (!SMTP_USER || !SMTP_PASS || SMTP_USER.includes('your-email')) {
    console.error('\n❌ ERROR: Placeholder credentials detected in .env');
    console.error('Please update SMTP_USER and SMTP_PASS in .env with real credentials.');
    process.exit(1);
}

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
    },
});

transporter.verify(function (error, success) {
    if (error) {
        console.error('\n❌ Connection Failed:');
        console.error(error);
    } else {
        console.log('\n✅ SMTP Connection Successful!');
        console.log('Server is ready to take our messages');
    }
});
