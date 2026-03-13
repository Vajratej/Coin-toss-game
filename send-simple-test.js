const fs = require('fs');
const path = require('path');
const nodemailer = require('nodemailer');

const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^([^=]+)=(.*)$/);
        if (match) {
            const key = match[1].trim();
            let value = match[2].trim();
            if (value.startsWith('"') && value.endsWith('"')) value = value.slice(1, -1);
            process.env[key] = value;
        }
    });
}

const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '465'),
    secure: true,
    auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    },
});

async function main() {
    console.log('Sending Plain Text Test via', process.env.SMTP_USER);
    try {
        const info = await transporter.sendMail({
            from: process.env.SMTP_FROM, // Ensure this matches the auth user EXACTLY if strict
            to: 'pskdpvajratej@gmail.com',
            subject: 'OTP Test', // Short subject
            text: 'Your verification code is: 123456', // No links, no HTML, just text
        });
        console.log('✅ Sent! ID:', info.messageId);
    } catch (error) {
        console.error('❌ Failed:', error);
    }
}

main();
