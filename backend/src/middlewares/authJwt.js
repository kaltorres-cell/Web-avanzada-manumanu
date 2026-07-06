const jwt = require('jsonwebtoken');
const { User } = require('../models');

const authJwt = async (req, res, next) => {
  try {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
      return res.status(401).json({ success: false, message: 'Token JWT no enviado' });
    }

    const token = header.replace('Bearer ', '');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'manu_manu_secret');

    const user = await User.findByPk(decoded.id, {
      attributes: ['id', 'username', 'email', 'role']
    });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Usuario no existe' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: 'Token JWT inválido o expirado' });
  }
};

const onlyAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Acceso permitido solo para administradores' });
  }

  next();
};

module.exports = { authJwt, onlyAdmin };
