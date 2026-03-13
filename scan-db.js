const { PrismaClient } = require('@prisma/client');

async function testPort(port) {
    const url = `postgresql://vajratej:vajratej@127.0.0.1:${port}/postgres?schema=public`;
    console.log(`\nTesting Port ${port}...`);
    const prisma = new PrismaClient({ datasourceUrl: url });
    try {
        await prisma.$connect();
        console.log(`✅ SUCCESS on Port ${port}!`);
        await prisma.$disconnect();
        return true;
    } catch (e) {
        console.log(`❌ Failed on Port ${port}: ${e.message.split('\n')[0]}`);
        return false;
    }
}

async function main() {
    console.log('Scanning for Database...');
    await testPort(3000);
    await testPort(5432);
    await testPort(5433);
}

main();
