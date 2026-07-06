const router = require('express').Router();
const authController = require('../controllers/auth.controller');
const { authJwt } = require('../middlewares/authJwt');

router.post('/register', authController.register);
router.post('/login', authController.login);
router.get('/me', authJwt, authController.profile);

module.exports = router;
