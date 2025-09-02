const express = require('express');
const morgan = require('morgan');
const mysql = require('mysql2/promise');
const cors = require('cors'); 
require('dotenv').config(); 

const app = express();
const port = process.env.PORT || 3000;
const CUSTOM_API_KEY = process.env.CUSTOME_API_KEY;


app.use(morgan('dev'));
app.use(express.json());


app.use(cors({
  origin: [process.env.FRONT_URL || 'http://localhost:5173', 'http://frontend:5173'],
  credentials: true
}));

function checkApiKey(req, res, next) {
  const token = req.get('x-api-key');
  if (token !== CUSTOM_API_KEY) {
    return res.status(401).json({ error: 'Unauthorized', message: 'Invalid API key' });
  }
  next();
}


app.get('/health', (_req, res) => {
  res.status(200).json({ 
    ok: true, 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV || 'development'
  });
});

app.get('/', checkApiKey,(_req,res)=>{
  res.json({
    status: 'listening',
    port: port,
  })
})

app.get('/api', checkApiKey, (_req, res) => {
  res.json({ 
    message: 'authorized', 
    api: 'backend-api',
    version: '1.0.0'
  });
});


app.get('/api/db', checkApiKey, async (_req, res) => {
  let connection;
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'test',
    });
    const [rows] = await connection.query(
      'SELECT id, message, created_at FROM messages ORDER BY id DESC LIMIT 5'
    );
    
    res.json({ 
      success: true, 
      data: rows,
      count: rows.length 
    });
  } catch (error) {
    console.error('Database error:', error);
    res.status(500).json({ 
      success: false, 
      error: 'Database connection failed',
      message: error.message 
    });
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});


app.get('/api/test', checkApiKey, (_req, res) => {
  res.json({ 
    message: 'Backend API is working!',
    frontend_url: process.env.FRONT_URL,
    timestamp: new Date().toISOString()
  });
});


app.use((err, req, res, next) => {
  console.error('Error:', err);
  res.status(500).json({ 
    error: 'Internal server error',
    message: err.message 
  });
});


app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not found',
    path: req.path 
  });
});

// Start server
app.listen(port, '0.0.0.0', () => {
  console.log(`Backend server listening on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log(`Frontend URL: ${process.env.FRONT_URL || 'http://localhost:5173'}`);
  console.log(`API Key configured: ${CUSTOM_API_KEY ? 'Yes' : 'No'}`);
});
