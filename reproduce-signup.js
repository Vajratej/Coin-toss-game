
const fetch = require('node-fetch'); // Assuming node-fetch or global fetch is available (Node 18+)

// Helper to try signup on a specific port
async function trySignup(port) {
    const url = `http://localhost:${port}/api/auth/signup`;
    console.log(`\nTesting signup on ${url}...`);

    const body = {
        email: 'vayyurulk@gmail.com',
        password: 'vayyurulk@gmail.com',
        confirmPassword: 'vayyurulk@gmail.com'
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const contentType = response.headers.get('content-type');
        let data;
        if (contentType && contentType.includes('application/json')) {
            data = await response.json();
        } else {
            data = await response.text();
        }

        console.log(`Status: ${response.status}`);
        console.log('Response:', data);
        return { status: response.status, data };
    } catch (error) {
        console.log(`Failed to connect to port ${port}: ${error.code || error.message}`);
        return null;
    }
}

async function main() {
    // Try plausible ports
    const ports = [3002, 3005, 3000];

    for (const port of ports) {
        const result = await trySignup(port);
        if (result && result.status !== 404 && result.status !== 503 && result.data) {
            // If we got a response that isn't a "service not found", we probably hit the right app
            break;
        }
    }
}

main();
