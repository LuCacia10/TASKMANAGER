const http = require('http');

async function testApi() {
    try {
        console.log('--- Logging in as admin@example.com ---');

        // 1. Login
        const loginPayload = JSON.stringify({ email: 'admin@example.com', password: 'password123' });
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: loginPayload
        });
        const loginData = await loginRes.json();

        if (!loginData.token) {
            console.error('Login failed', loginData);
            return;
        }
        console.log('Token received successfully.');
        const token = loginData.token;

        // 2. Get Boards
        console.log('--- Fetching Boards ---');
        const boardsRes = await fetch('http://localhost:5000/api/boards', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const boards = await boardsRes.json();

        if (!boards || boards.length === 0) {
            console.error('No boards found');
            return;
        }

        const boardId = boards[0]._id;
        console.log(`Found Board: ${boards[0].title} (${boardId})`);
        console.log('Current members:', boards[0].members.map(m => m.email).join(', '));

        // 3. Add Member
        console.log('--- Adding marie@example.com to Board ---');
        const addMemberPayload = JSON.stringify({ email: 'marie@example.com' });
        const addMemberRes = await fetch(`http://localhost:5000/api/boards/${boardId}/members`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: addMemberPayload
        });

        const addMemberData = await addMemberRes.json();
        if (addMemberRes.ok) {
            console.log('Successfully added member!');
            console.log('Updated member list IDs:', addMemberData.members);
        } else {
            console.error('Failed to add member:', addMemberData);
        }

    } catch (e) {
        console.error(e);
    }
}

testApi();
