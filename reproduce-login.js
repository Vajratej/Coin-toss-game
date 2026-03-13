
const fetch = require('node-fetch');

async function login() {
    const url = 'http://localhost:3000/api/auth/login';
    console.log(`Testing login on ${url}...`);

    const body = {
        email: 'vayyurulk@gmail.com',
        password: 'vayyurulk@gmail.com',
        rememberMe: false
    };

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body),
        });

        const data = await response.json();
        const setCookie = response.headers.get('set-cookie');

        console.log(`Status: ${response.status}`);
        console.log('Set-Cookie:', setCookie ? 'Present' : 'Missing');
        console.log('Response:', data);

        // If we get a cookie, verify it
        if (response.ok && setCookie) {
            console.log('Login successful with cookie.');
            // We can't easily reproduce the middleware check here without successful browser navigation
            // but status 200 + cookie means the route logic (using jose) worked.
        }

    } catch (error) {
        console.error('Login failed:', error);
    }
}

login();
