// Importa o Express para o uso do router
const express = require('express');
const router = express.Router();

// Importa o authController
const AuthController = require('../Controllers/authControllers');
const { verificarToken } = require('../middleware/authMiddleware');

// Rota POST para login
router.post('/login', AuthController.login);
router.get('/sessao', verificarToken, AuthController.sessao);

// Exporta a rota de login
module.exports = router;