const { PrismaClient } = require('@prisma/client');

async function testConnection(user, pass, dbName) {
    const url = `postgresql://${user}:${pass}@147.93.155.38:3000/${dbName}?schema=public`;
    console.log(`\nTesting: ${user} : ${pass} @ ${dbName}`);

    const prisma = new PrismaClient({ datasourceUrl: url });
    try {
        await prisma.$connect();
        console.log('✅ Connection Successful!');
        await prisma.$disconnect();
        return true;
    } catch (e) {
        // Only show the first line of error to see if it's Auth or Connection Refused
        const errorLine = e.message.split('\n').find(l => l.includes('Authentication failed') || l.includes('database') || l.includes('does not exist'));
        console.log(`❌ Failed: ${errorLine || e.message.split('\n')[0]}`);
        return false;
    }
}

async function main() {
    console.log('Brute Force Connection Check...');

    // Test 1: User's provided info exactly
    await testConnection('vajratej', 'vajratej', 'postgresql-database-lcksw8ckcocsogk0ww08kwso');

    // Test 2: Provided DB name but default 'postgres' user
    await testConnection('postgres', 'vajratej', 'postgresql-database-lcksw8ckcocsogk0ww08kwso');

    // Test 3: Original 'postgres' DB with user 'vajratej'
    await testConnection('vajratej', 'vajratej', 'postgres');

    // Test 4: Default superuser 'postgres' with 'vajratej' pass on 'postgres' DB
    await testConnection('postgres', 'vajratej', 'postgres');
}

main();
