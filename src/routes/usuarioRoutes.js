const express = require('express');
const {
    cadastrar,
    login,
    listar,
    buscarPorId,
    atualizar,
    deletar
} = require('../controllers/usuarioController');

const router = express.Router();

router.post('/cadastro', cadastrar);
router.post('/login', login);
router.get('/', listar);
router.get('/:id', buscarPorId);
router.put('/:id', atualizar);
router.delete('/:id', deletar);

module.exports = router;