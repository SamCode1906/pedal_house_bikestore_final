const express = require('express');
const saleController = require('../controllers/saleController'); // ⚠️ Verifica esta línea
const { authenticateToken } = require('../middlewares/auth');
const router = express.Router();

router.use(authenticateToken);

router.post('/create', saleController.createSale);
router.get('/my-orders', saleController.getSalesByUser);
router.get('/all', saleController.getAllSales);
router.get('/detail/:id', saleController.getSaleDetail);
router.get('/dashboard', saleController.getSalesDashboard);

module.exports = router;