const { PrismaClient } = require('@prisma/client');

const password = encodeURIComponent('vajratej');
const url = `postgresql://vajratej:${password}@147.93.155.38:3000/postgres?schema=public`;

const prisma = new PrismaClient({
    datasourceUrl: url
});

async function main() {
    console.log('Testing Database Connection with Encoded Password...');
    console.log(`URL: ${url}`);
    try {
        await prisma.$connect();
        console.log('✅ Connection Successful!');

        const count = await prisma.user.count();
        console.log(`User count: ${count}`);
    } catch (e) {
        console.error('❌ Connection Failed:', e.message);
    } finally {
        await prisma.$disconnect();
    }
}

main();
