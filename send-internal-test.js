const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

// Manual .env parser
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
const SMTP_FROM = process.env.SMTP_FROM || `Coin Toss <${SMTP_USER}>`;

console.log('Sending Test Email to SELF...');
console.log(`To: ${SMTP_USER}`);

const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465,
    auth: {
        user: SMTP_USER,
        pass: SMTP_PASS,
    },
});

async function main() {
    try {
        const info = await transporter.sendMail({
            from: SMTP_FROM,
            to: SMTP_USER, // Sending to self to verify internal delivery works
            subject: 'Coin Toss Game - Internal Test',
            text: 'This is an internal test to verify the SMTP server accepts messages.',
        });
        console.log('\n✅ Internal Email Sent Successfully!');
        console.log('Message ID:', info.messageId);
        console.log('Response:', info.response);
    } catch (error) {
        console.error('\n❌ Sending Failed:');
        console.error(error);
    }
}

main();
