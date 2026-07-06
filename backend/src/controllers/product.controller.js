const { Product } = require('../models');

const listProducts = async (_req, res) => {
  const products = await Product.findAll({ order: [['createdAt', 'DESC']] });
  res.json({ success: true, products });
};

const createProduct = async (req, res) => {
  const { name, description, price, category, image } = req.body;

  if (!name || !description || !price || !category) {
    return res.status(400).json({ success: false, message: 'Completa nombre, descripción, precio y categoría' });
  }

  const product = await Product.create({ name, description, price, category, image });
  res.status(201).json({ success: true, message: 'Producto creado', product });
};

module.exports = { listProducts, createProduct };
