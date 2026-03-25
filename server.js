const express = require('express');
const http = require('http');
const WebSocket = require('ws');
const mysql = require('mysql2');
const cors = require('cors');
const path = require('path');

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname)));

// MySQL connection
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'task_sync'
});

db.connect((err) => {
    if (err) {
        console.error('Database connection failed:', err);
        return;
    }
    console.log('Connected to MySQL database');
});

// Store all connected clients
const clients = new Set();

// WebSocket connection handling
wss.on('connection', (ws) => {
    console.log('New client connected');
    clients.add(ws);

    // Send message to all clients
    const broadcast = (data) => {
        clients.forEach(client => {
            if (client.readyState === WebSocket.OPEN) {
                client.send(JSON.stringify(data));
            }
        });
    };

    // Handle messages from clients
    ws.on('message', async (message) => {
        try {
            const data = JSON.parse(message);
            console.log('Received:', data);

            switch (data.type) {
                case 'add_task':
                    // Add new task to database
                    const [result] = await db.promise().query(
                        'INSERT INTO tasks (title, description, user_name) VALUES (?, ?, ?)',
                        [data.task.title, data.task.description, data.task.user_name]
                    );
                    
                    // Get the inserted task
                    const [newTask] = await db.promise().query(
                        'SELECT * FROM tasks WHERE id = ?',
                        [result.insertId]
                    );
                    
                    // Broadcast to all clients
                    broadcast({
                        type: 'task_added',
                        task: newTask[0]
                    });
                    break;

                case 'update_status':
                    // Update task status
                    await db.promise().query(
                        'UPDATE tasks SET status = ? WHERE id = ?',
                        [data.status, data.taskId]
                    );
                    
                    // Get updated task
                    const [updatedTask] = await db.promise().query(
                        'SELECT * FROM tasks WHERE id = ?',
                        [data.taskId]
                    );
                    
                    // Broadcast update
                    broadcast({
                        type: 'task_updated',
                        task: updatedTask[0]
                    });
                    break;

                case 'delete_task':
                    // Delete task
                    await db.promise().query(
                        'DELETE FROM tasks WHERE id = ?',
                        [data.taskId]
                    );
                    
                    // Broadcast deletion
                    broadcast({
                        type: 'task_deleted',
                        taskId: data.taskId
                    });
                    break;
            }
        } catch (error) {
            console.error('Error processing message:', error);
        }
    });

    // Handle client disconnect
    ws.on('close', () => {
        console.log('Client disconnected');
        clients.delete(ws);
    });

    // Send existing tasks to new client
    const sendExistingTasks = async () => {
        try {
            const [tasks] = await db.promise().query('SELECT * FROM tasks ORDER BY created_at DESC');
            ws.send(JSON.stringify({
                type: 'initial_tasks',
                tasks: tasks
            }));
        } catch (error) {
            console.error('Error fetching tasks:', error);
        }
    };

    sendExistingTasks();
});

// Start server
const PORT = 3000;
server.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});