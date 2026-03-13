const { Client } = require('pg');

async function check(user, pass, host, port, db) {
    console.log(`\nTesting: User=${user} | Pass=${pass} | DB=${db}`);
    const client = new Client({
        user: user,
        password: pass,
        host: host,
        port: port,
        database: db,
        ssl: false
    });

    try {
        await client.connect();
        console.log('✅ SUCCESS!');
        await client.end();
        return true;
    } catch (e) {
        console.log(`❌ Failed: ${e.message}`);
        return false;
    }
}

async function main() {
    const host = '147.93.155.38';
    const port = 5433;
    const dbName = 'postgres';
    const user = 'postgres';
    const pass = 'NEW_STRONG_PASSWORD';

    console.log(`--- Testing New Credential: ${user}:${pass} ---`);

    const client = new Client({
        user: user,
        password: pass,
        host: host,
        port: port,
        database: dbName,
        ssl: { rejectUnauthorized: false }
    });

    try {
        await client.connect();
        console.log('✅ SUCCESS! Connection established with new password.');
        await client.end();
    } catch (e) {
        console.log(`❌ Failed: ${e.message}`);
    }
}

main();
