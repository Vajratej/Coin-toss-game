const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');

// Simple .env parser to get the updated URL
const envPath = path.join(__dirname, '.env');
let dbUrl = "postgresql://vajratej:vajratej@127.0.0.1:3000/postgres?schema=public";

if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf8');
    envContent.split('\n').forEach(line => {
        const match = line.match(/^DATABASE_URL=(.*)$/);
        if (match) {
            let value = match[1].trim();
            if (value.startsWith('"') && value.endsWith('"')) {
                value = value.slice(1, -1);
            }
            dbUrl = value;
        }
    });
}

const prisma = new PrismaClient({
    datasourceUrl: dbUrl
});

async function main() {
    console.log('Testing Database Connection...');
    console.log(`URL: ${dbUrl}`);
    try {
        await prisma.$connect();
        console.log('✅ Connection Successful!');

        // Try a simple query
        const count = await prisma.user.count();
        console.log(`User count: ${count}`);
    } catch (e) {
        console.error('❌ Connection Failed:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
