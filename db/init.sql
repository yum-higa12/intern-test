CREATE DATABASE IF NOT EXISTS appdb;
CREATE USER IF NOT EXISTS 'app'@'%' IDENTIFIED BY 'app_pw';
GRANT ALL PRIVILEGES ON appdb.* TO 'app'@'%';
FLUSH PRIVILEGES;

USE appdb;
CREATE TABLE IF NOT EXISTS messages (
  id INT AUTO_INCREMENT PRIMARY KEY,
  message VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS win_counts ( 
  player ENUM('X','O') NOT NULL PRIMARY KEY,
  wins INT NOT NULL DEFAULT 0
);
INSERT INTO win_counts (player, wins) VALUES ('X',0),('O',0)
ON DUPLICATE KEY UPDATE wins = wins;

INSERT INTO messages(message) VALUES
('Hello from MySQL'),
('Docker Compose + Workbench ready');

