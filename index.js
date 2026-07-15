require('dotenv').config();
const { Client, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

async function testConnection() {
  try {
    const client = new Client({
      connectionString: process.env.DATABASE_URL
    });

    await client.connect();
    console.log('Conexão bem-sucedida!');
    await client.end();
  } catch (error) {
    console.error(error);
  }
}

testConnection();