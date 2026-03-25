class TaskSync {
    constructor() {
        this.ws = null;
        this.userName = 'Anonymous';
        this.tasks = [];
        this.init();
    }

    init() {
        this.setupWebSocket();
        this.setupEventListeners();
        this.loadUserName();
    }

    setupWebSocket() {
        this.ws = new WebSocket('ws://localhost:3000');

        this.ws.onopen = () => {
            console.log('Connected to server');
            this.updateConnectionStatus(true);
            this.addActivity('System', 'Connected to server');
        };

        this.ws.onclose = () => {
            console.log('Disconnected from server');
            this.updateConnectionStatus(false);
            this.addActivity('System', 'Disconnected from server');
            
            // Try to reconnect after 3 seconds
            setTimeout(() => this.setupWebSocket(), 3000);
        };

        this.ws.onerror = (error) => {
            console.error('WebSocket error:', error);
            this.updateConnectionStatus(false);
        };

        this.ws.onmessage = (event) => {
            const data = JSON.parse(event.data);
            this.handleServerMessage(data);
        };
    }

    handleServerMessage(data) {
        switch (data.type) {
            case 'initial_tasks':
                this.tasks = data.tasks;
                this.renderTasks();
                break;

            case 'task_added':
                this.tasks.unshift(data.task);
                this.renderTasks();
                this.addActivity(data.task.user_name, `added task: "${data.task.title}"`);
                break;

            case 'task_updated':
                const index = this.tasks.findIndex(t => t.id === data.task.id);
                if (index !== -1) {
                    this.tasks[index] = data.task;
                    this.renderTasks();
                    this.addActivity(data.task.user_name, `updated task: "${data.task.title}" to ${data.task.status}`);
                }
                break;

            case 'task_deleted':
                this.tasks = this.tasks.filter(t => t.id !== data.taskId);
                this.renderTasks();
                this.addActivity('System', 'Task deleted');
                break;
        }
    }

    setupEventListeners() {
        // Task form submission
        document.getElementById('taskForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTask();
        });

        // User name input
        document.getElementById('userName').addEventListener('change', (e) => {
            this.userName = e.target.value || 'Anonymous';
        });
    }

    loadUserName() {
        const savedName = localStorage.getItem('userName');
        if (savedName) {
            this.userName = savedName;
            document.getElementById('userName').value = savedName;
        }
    }

    addTask() {
        const title = document.getElementById('taskTitle').value;
        const description = document.getElementById('taskDesc').value;

        if (!title) return;

        const task = {
            title: title,
            description: description,
            user_name: this.userName
        };

        // Save user name
        localStorage.setItem('userName', this.userName);

        // Send to server
        this.ws.send(JSON.stringify({
            type: 'add_task',
            task: task
        }));

        // Clear form
        document.getElementById('taskForm').reset();
    }

    updateTaskStatus(taskId, newStatus) {
        this.ws.send(JSON.stringify({
            type: 'update_status',
            taskId: taskId,
            status: newStatus
        }));
    }

    deleteTask(taskId) {
        if (confirm('Are you sure you want to delete this task?')) {
            this.ws.send(JSON.stringify({
                type: 'delete_task',
                taskId: taskId
            }));
        }
    }

    renderTasks() {
        const container = document.getElementById('tasksList');
        
        if (this.tasks.length === 0) {
            container.innerHTML = '<p class="no-tasks">No tasks yet</p>';
            return;
        }

        container.innerHTML = this.tasks.map(task => `
            <div class="task-card ${task.status}">
                <div class="task-content">
                    <div class="task-title">${this.escapeHtml(task.title)}</div>
                    <div class="task-desc">${this.escapeHtml(task.description || 'No description')}</div>
                    <div class="task-meta">
                        <span>👤 ${this.escapeHtml(task.user_name)}</span>
                        <span>📅 ${new Date(task.created_at).toLocaleString()}</span>
                        <span>📊 ${task.status}</span>
                    </div>
                </div>
                <div class="task-actions">
                    ${this.getStatusButtons(task)}
                    <button class="delete-btn" onclick="app.deleteTask(${task.id})">Delete</button>
                </div>
            </div>
        `).join('');
    }

    getStatusButtons(task) {
        const statuses = ['pending', 'in-progress', 'completed'];
        return statuses.map(status => `
            <button class="status-btn" onclick="app.updateTaskStatus(${task.id}, '${status}')">
                ${status}
            </button>
        `).join('');
    }

    updateConnectionStatus(connected) {
        const statusEl = document.getElementById('connectionStatus');
        if (connected) {
            statusEl.textContent = '🟢 Connected';
            statusEl.className = 'connection-status connected';
        } else {
            statusEl.textContent = '🔴 Disconnected';
            statusEl.className = 'connection-status disconnected';
        }
    }

    addActivity(user, action) {
        const container = document.getElementById('activityList');
        const time = new Date().toLocaleTimeString();
        
        const activityEl = document.createElement('div');
        activityEl.className = 'activity-item';
        activityEl.innerHTML = `
            <span class="activity-time">${time}</span>
            <span class="activity-user">${this.escapeHtml(user)}</span>
            <span>${this.escapeHtml(action)}</span>
        `;
        
        container.insertBefore(activityEl, container.firstChild);
        
        // Keep only last 10 activities
        while (container.children.length > 10) {
            container.removeChild(container.lastChild);
        }
    }

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }
}

// Initialize app
const app = new TaskSync();