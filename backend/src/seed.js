require('dotenv').config();
const bcrypt = require('bcryptjs');
const { sequelize, User, Product } = require('./models');

const runSeed = async () => {
  await sequelize.sync({ alter: true });

  const adminPassword = await bcrypt.hash('Admin12345', 10);
  await User.findOrCreate({
    where: { email: 'admin@manumanu.com' },
    defaults: {
      username: 'Administrador Manu Manu',
      email: 'admin@manumanu.com',
      password: adminPassword,
      role: 'admin'
    }
  });

  const count = await Product.count();
  if (count === 0) {
    await Product.bulkCreate([
      { name: 'Ramo rosa eterno', description: 'Detalle artesanal con flores eternas.', price: 12, category: 'Flores eternas', image: 'assets/flores-rosado.jpg' },
      { name: 'Topper en fomix', description: 'Topper personalizado para tortas.', price: 4, category: 'Productos en fomix', image: 'assets/fomix-topper.jpg' },
      { name: 'Llavero de resina', description: 'Llavero personalizado con resina epóxica.', price: 5, category: 'Productos en resina', image: 'assets/resina-llavero.jpg' },
      { name: 'Piñata personaje', description: 'Piñata temática hecha bajo pedido.', price: 20, category: 'Piñatas', image: 'assets/pinata-personaje.jpg' }
    ]);
  }

  console.log('Base de datos inicializada correctamente.');
  console.log('Admin: admin@manumanu.com / Admin12345');
  process.exit(0);
};

runSeed().catch(error => {
  console.error('Error al inicializar la base de datos:', error);
  process.exit(1);
});
