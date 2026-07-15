const pool = require('../db/conexao');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

const cadastrar = async (req, res) => {
    try {
        const { nome, email, senha, time_favorito_id } = req.body;

        const senhaHash = await bcrypt.hash(senha, 10);

        const query = `
            INSERT INTO usuarios (nome, email, senha, time_favorito_id)
            VALUES ($1, $2, $3, $4)
            RETURNING id, nome, email, time_favorito_id, criado_em
        `;
        const values = [nome, email, senhaHash, time_favorito_id || null];

        const { rows } = await pool.query(query, values);
        return res.status(201).json(rows[0]);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const login = async (req, res) => {
    try {
        const { email, senha } = req.body;

        const query = 'SELECT * FROM usuarios WHERE email = $1';
        const { rows } = await pool.query(query, [email]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        const usuario = rows[0];
        const senhaValida = await bcrypt.compare(senha, usuario.senha);

        if (!senhaValida) {
            return res.status(401).json({ error: 'Senha incorreta' });
        }

        const token = jwt.sign({ id: usuario.id }, process.env.JWT_SECRET, { expiresIn: '1d' });

        delete usuario.senha;

        return res.status(200).json({ usuario, token });
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const listar = async (req, res) => {
    try {
        const query = 'SELECT id, nome, email, time_favorito_id, criado_em FROM usuarios';
        const { rows } = await pool.query(query);
        return res.status(200).json(rows);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const buscarPorId = async (req, res) => {
    try {
        const { id } = req.params;

        const query = 'SELECT id, nome, email, time_favorito_id, criado_em FROM usuarios WHERE id = $1';
        const { rows } = await pool.query(query, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        return res.status(200).json(rows[0]);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const atualizar = async (req, res) => {
    try {
        const { id } = req.params;
        const { nome, email, time_favorito_id } = req.body;

        const query = `
            UPDATE usuarios 
            SET nome = $1, email = $2, time_favorito_id = $3 
            WHERE id = $4 
            RETURNING id, nome, email, time_favorito_id, criado_em
        `;
        const values = [nome, email, time_favorito_id, id];

        const { rows } = await pool.query(query, values);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        return res.status(200).json(rows[0]);
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

const deletar = async (req, res) => {
    try {
        const { id } = req.params;

        const query = 'DELETE FROM usuarios WHERE id = $1 RETURNING *';
        const { rows } = await pool.query(query, [id]);

        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuário não encontrado' });
        }

        return res.status(204).send();
    } catch (error) {
        return res.status(500).json({ error: error.message });
    }
};

module.exports = {
    cadastrar,
    login,
    listar,
    buscarPorId,
    atualizar,
    deletar
};