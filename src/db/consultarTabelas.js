require('dotenv').config();
const { Client, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

async function verificarTabelas() {
    try {
        const client = new Client({
            connectionString: process.env.DATABASE_URL
        });

        await client.connect();

        const query = `
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      ORDER BY table_name;
    `;

        const res = await client.query(query);
        console.table(res.rows);

        await client.end();
    } catch (error) {
        console.error(error);
    }
}

verificarTabelas();