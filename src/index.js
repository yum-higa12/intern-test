const express = require('express');
const morgan = require('morgan');
const mysql = require('mysql2/promise');
const app = express();
const cors = requrie('cors')
const port = process.env.PORT||3000;
const CUSTOME_API_KEY = process.env.CUSTOME_API_KEY;


function checkApiKey(req, res, next) {
  const token = req.get('x-api-key');
  if (token !== CUSTOME_API_KEY) return res.status(401).send('Unauthorized');
  next();
}

app.get('/health', (_req,res)=>res.status(200)?.send(res.json({ok:true})));

app.get('/',checkApiKey,(_req,res)=>res.send('authorized'))

app.get('/db',checkApiKey,async(_req,res)=>{
  try{
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST,
      port: process.env.DB_PORT || 3306,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
    });
    const [rows] = await connection.query(
      'SELECT id, message, created_at FROM messages ORDER BY id DESC LIMIT 5'
    );
    await connection.end();
    res.json(rows);
  }catch(e){
    res.status(500).json({error: e.message});
  }
})
app.listen(process.env.PORT || 3000, '0.0.0.0', () => console.log('listening'));
