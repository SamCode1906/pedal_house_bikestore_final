const express = require('express');
const authController = require('../controllers/authController');
const { authenticateToken } = require('../middlewares/auth');
const router = express.Router();

// Rutas públicas
router.post('/register', authController.register);
router.post('/login', authController.login);

// Ruta protegida (solo admin)
router.get('/users', authenticateToken, authController.getUsers);

module.exports = router;