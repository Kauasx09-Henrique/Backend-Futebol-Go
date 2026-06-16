require('dotenv').config();
const { Client } = require('pg');

async function testConnection() {
  try {
    const client = new Client({
      connectionString: process.env.ConexaoBD,
      ssl: {
        rejectUnauthorized: false
      }
    });

    await client.connect();
    console.log('\n----------  Conexão bem-sucedida! ----------');
    await client.end();
  } catch (error) {
    console.error(error);
  }
}

testConnection();