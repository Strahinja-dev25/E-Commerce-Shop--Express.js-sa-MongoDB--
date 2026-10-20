const path = require('path');

const express = require('express');

const shopController = require('../controllers/shop');
const isAuth = require('../middleware/is-auth');

const router = express.Router();

router.get('/', shopController.getIndex);

// Product Routes
router.get('/products', shopController.getProducts);

router.get('/products/:productId', shopController.getProduct);

// Cart Routes
router.get('/cart', isAuth, shopController.getCart);

router.post('/cart-delete-item', isAuth, shopController.postCartDeleteProduct);

router.post('/cart', isAuth, shopController.postCart);

// Checkout Routes
router.get('/checkout', isAuth, shopController.getCheckout);

// Ovde je propust u Bezbednosti jer moze da se lazira placanje ako se posle stavljanja u korpu ode na link /checkout/success, samo se baza ne poklapa sa stripe dashboard-om, ali ljudi mogu da laziraju da su platili
router.get('/checkout/success', isAuth, shopController.getCheckoutSuccess);

router.get('/checkout/cancel', isAuth, shopController.getCheckout);

// Order Routes
router.get('/orders', isAuth, shopController.getOrders);

router.get('/orders/:orderId', isAuth, shopController.getInvoice);

module.exports = router;
