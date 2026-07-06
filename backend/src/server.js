require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { sequelize } = require('./models');
const authRoutes = require('./routes/auth.routes');
const productRoutes = require('./routes/product.routes');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors({ origin: process.env.FRONTEND_URL || 'http://localhost:4200' }));
app.use(express.json());

app.get('/', (_req, res) => {
  res.json({ message: 'API Manu Manu activa con JWT, backend y base de datos SQLite' });
});

app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);

sequelize.sync({ alter: true }).then(() => {
  app.listen(PORT, () => console.log(`Backend Manu Manu en http://localhost:${PORT}`));
}).catch(error => {
  console.error('No se pudo conectar la base de datos:', error);
});
