-- Create database
CREATE DATABASE IF NOT EXISTS task_sync;
USE task_sync;

-- Create tasks table
CREATE TABLE tasks (
    id INT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(100) NOT NULL,
    description TEXT,
    status ENUM('pending', 'in-progress', 'completed') DEFAULT 'pending',
    user_name VARCHAR(50) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data
INSERT INTO tasks (title, description, status, user_name) VALUES
('Complete project proposal', 'Write project proposal for client', 'pending', 'John'),
('Review code changes', 'Check pull requests', 'in-progress', 'Sarah'),
('Update documentation', 'Add API documentation', 'completed', 'Mike');

SELECT * FROM tasks;
