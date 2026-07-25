const express = require('express');
const router = express.Router();
const cartController = require('../controllers/cartController');
const { auth } = require('../middleware/auth');

// All cart endpoints are secured by authentication
router.use(auth);

router.get('/', cartController.getCart);
router.post('/add', cartController.addToCart);
router.put('/update', cartController.updateCartItemQuantity);
router.delete('/remove/:productId', cartController.removeFromCart);
router.post('/merge', cartController.mergeCart);

module.exports = router;
