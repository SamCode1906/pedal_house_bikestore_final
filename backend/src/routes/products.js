// routes/products.js
const express = require('express');
const productController = require('../controllers/productController');
const { authenticateToken } = require('../middlewares/auth');
const router = express.Router();

// Rutas públicas
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

// Rutas protegidas (solo admin)
router.post('/', authenticateToken, productController.createProduct);
router.put('/:id', authenticateToken, productController.updateProduct);
router.delete('/:id', authenticateToken, productController.deleteProduct);

module.exports = router;