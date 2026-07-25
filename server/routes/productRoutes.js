const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { auth, adminAuth } = require('../middleware/auth');

router.get('/', productController.getAllProducts);
router.get('/:id', productController.getProductById);
router.post('/', auth, adminAuth, productController.createProduct);
router.post('/:id/reviews', auth, productController.addProductReview);

module.exports = router;
