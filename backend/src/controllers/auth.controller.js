const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { User } = require('../models');

const adminEmails = ['admin@manumanu.com', 'karen@manumanu.com'];

const buildUserResponse = (user) => ({
  uid: String(user.id),
  username: user.username,
  email: user.email,
  role: user.role
});

const createToken = (user) => jwt.sign(
  { id: user.id, email: user.email, role: user.role },
  process.env.JWT_SECRET || 'manu_manu_secret',
  { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
);

const register = async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ success: false, message: 'Completa usuario, correo y contraseña' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'La contraseña debe tener mínimo 6 caracteres' });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ where: { email: cleanEmail } });

    if (existingUser) {
      return res.status(409).json({ success: false, message: 'Este correo ya está registrado' });
    }

    const encryptedPassword = await bcrypt.hash(password.trim(), 10);
    const role = adminEmails.includes(cleanEmail) ? 'admin' : 'user';

    const user = await User.create({
      username: username.trim(),
      email: cleanEmail,
      password: encryptedPassword,
      role
    });

    const token = createToken(user);

    return res.status(201).json({
      success: true,
      message: 'Usuario registrado correctamente',
      token,
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error al registrar usuario' });
  }
};

const login = async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginValue = (identifier || email || '').trim().toLowerCase();

    if (!loginValue || !password) {
      return res.status(400).json({ success: false, message: 'Completa usuario/correo y contraseña' });
    }

    const user = await User.findOne({ where: { email: loginValue } });

    if (!user) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos' });
    }

    const validPassword = await bcrypt.compare(password.trim(), user.password);

    if (!validPassword) {
      return res.status(401).json({ success: false, message: 'Correo o contraseña incorrectos' });
    }

    const token = createToken(user);

    return res.json({
      success: true,
      message: 'Inicio de sesión exitoso',
      token,
      user: buildUserResponse(user)
    });
  } catch (error) {
    return res.status(500).json({ success: false, message: 'Error al iniciar sesión' });
  }
};

const profile = (req, res) => {
  return res.json({ success: true, user: buildUserResponse(req.user) });
};

module.exports = { register, login, profile };
