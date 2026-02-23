const express = require('express');
const router = express.Router();
const Product = require('../models/Product');

// View all products
router.get('/', async (req, res) => {
  try {
    const products = await Product.findAll({ order: [['createdAt', 'DESC']] });
    res.render('products', { title: 'Products', products, error: null });
  } catch (error) {
    console.error(error);
    res.render('products', { title: 'Products', products: [], error: 'Failed to load products.' });
  }
});

// View add product form
router.get('/add', (req, res) => {
  res.render('add-product', { title: 'Add Product', error: null });
});

// Handle add product
router.post('/add', async (req, res) => {
  try {
    const { name, price, description, stock } = req.body;

    if (!name || !price || !stock) {
      return res.render('add-product', {
        title: 'Add Product',
        error: 'Name, Price, and Stock are required.'
      });
    }

    await Product.create({
      name,
      price: parseFloat(price),
      description,
      stock: parseInt(stock, 10)
    });

    res.redirect('/products');
  } catch (error) {
    console.error(error);
    res.render('add-product', { title: 'Add Product', error: 'Failed to add product.' });
  }
});

// Handle delete product
router.post('/:id/delete', async (req, res) => {
  try {
    await Product.destroy({ where: { id: req.params.id } });
    res.redirect('/products');
  } catch (error) {
    console.error(error);
    res.redirect('/products?error=Failed to delete product');
  }
});

module.exports = router;
