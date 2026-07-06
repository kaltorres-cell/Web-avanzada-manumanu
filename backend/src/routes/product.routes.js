const router = require('express').Router();
const productController = require('../controllers/product.controller');
const { authJwt, onlyAdmin } = require('../middlewares/authJwt');

router.get('/', authJwt, productController.listProducts);
router.post('/', authJwt, onlyAdmin, productController.createProduct);

module.exports = router;
