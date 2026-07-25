const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { auth, adminAuth } = require('../middleware/auth');

router.post('/', auth, orderController.createOrder);
router.get('/my-orders', auth, orderController.getMyOrders);
router.get('/admin/all', auth, adminAuth, orderController.getAllOrders);
router.put('/:id/status', auth, orderController.updateOrderStatus);

module.exports = router;
