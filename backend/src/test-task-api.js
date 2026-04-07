const http = require('http');

async function testTaskAssignee() {
    try {
        console.log('--- Logging in as admin@example.com ---');

        // 1. Login
        const loginPayload = JSON.stringify({ email: 'admin@example.com', password: 'password123' });
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: loginPayload
        });
        const loginText = await loginRes.text();
        let loginData;
        try {
            loginData = JSON.parse(loginText);
        } catch (e) {
            console.error('Login returned non-JSON:', loginText);
            return;
        }

        if (!loginData.token) {
            console.error('Login failed', loginData);
            return;
        }
        const token = loginData.token;

        // 2. Get Boards
        const boardsRes = await fetch('http://localhost:5000/api/boards', {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const boardsText = await boardsRes.text();
        let boards;
        try { boards = JSON.parse(boardsText); } catch (e) {
            console.error('Boards returned non-JSON:', boardsText);
            return;
        }
        const boardId = boards[0]._id;

        // 3. Get Lists
        const listsRes = await fetch(`http://localhost:5000/api/lists/board/${boardId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const listsText = await listsRes.text();
        let lists;
        try { lists = JSON.parse(listsText); } catch (e) {
            console.error('Lists returned non-JSON:', listsText);
            return;
        }
        const listId = lists[0]._id;

        // 4. Get Tasks
        const tasksRes = await fetch(`http://localhost:5000/api/tasks/list/${listId}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        const tasksText = await tasksRes.text();
        let tasks;
        try { tasks = JSON.parse(tasksText); } catch (e) {
            console.error('Tasks returned non-JSON:', tasksText);
            return;
        }
        const task = tasks[0];

        console.log(`Testing Task: ${task.title}`);
        console.log('Initial Assignees:', task.assignees.map(a => a.email).join(', '));

        // 5. Update Task by toggling the first assignee off, and adding a new dummy ID
        const userIdToRemove = task.assignees[0]._id;
        const newAssignees = task.assignees.filter(a => a._id !== userIdToRemove).map(a => a._id);

        console.log('Attempting to send pure string IDs in payload...', newAssignees);

        const updatePayload = JSON.stringify({ assignees: newAssignees });
        const updateRes = await fetch(`http://localhost:5000/api/tasks/${task._id}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: updatePayload
        });

        const updatedTask = await updateRes.json();
        if (updateRes.ok) {
            console.log('Successfully updated task assignees!');
            console.log('New Assignees returned by API:', updatedTask.assignees.map(a => a.email).join(', '));
        } else {
            console.error('Failed to update task:', updatedTask);
        }

    } catch (e) {
        console.error(e);
    }
}

testTaskAssignee();
