require('dotenv').config();
const { Client, neonConfig } = require('@neondatabase/serverless');
const ws = require('ws');

neonConfig.webSocketConstructor = ws;

async function criarTabelas() {
    try {
        const client = new Client({
            connectionString: process.env.DATABASE_URL
        });

        await client.connect();

        const query = `
      CREATE TABLE IF NOT EXISTS clubes (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        sigla VARCHAR(10) UNIQUE,
        pais VARCHAR(50),
        estado VARCHAR(50),
        cidade VARCHAR(50),
        fundacao DATE,
        estadio VARCHAR(100),
        escudo_url TEXT,
        criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS usuarios (
        id SERIAL PRIMARY KEY,
        nome VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        senha VARCHAR(255) NOT NULL,
        tema VARCHAR(20) NOT NULL,
        time_favorito_id INTEGER REFERENCES clubes(id),
        criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS titulos (
        id SERIAL PRIMARY KEY,
        clube_id INTEGER NOT NULL REFERENCES clubes(id),
        nome_titulo VARCHAR(100) NOT NULL,
        ano INTEGER NOT NULL,
        criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS partidas (
        id SERIAL PRIMARY KEY,
        clube_casa_id INTEGER NOT NULL REFERENCES clubes(id),
        clube_visitante_id INTEGER NOT NULL REFERENCES clubes(id),
        campeonato VARCHAR(100) NOT NULL,
        data_partida TIMESTAMP NOT NULL,
        gols_casa INTEGER NOT NULL DEFAULT 0,
        gols_visitante INTEGER NOT NULL DEFAULT 0,
        estadio VARCHAR(100),
        status VARCHAR(20) NOT NULL DEFAULT 'AGENDADA',
        criado_em TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS jogos_assistidos (
        id SERIAL PRIMARY KEY,
        usuario_id INTEGER NOT NULL REFERENCES usuarios(id),
        partida_id INTEGER NOT NULL REFERENCES partidas(id),
        avaliacao INTEGER CHECK (avaliacao >= 1 AND avaliacao <= 5),
        observacao TEXT,
        assistido_em TIMESTAMP NOT NULL DEFAULT NOW(),
        UNIQUE(usuario_id, partida_id)
      );
    `;

        await client.query(query);
        console.log('Tabelas criadas com sucesso!');

        await client.end();
    } catch (error) {
        console.error(error);
    }
}

criarTabelas();