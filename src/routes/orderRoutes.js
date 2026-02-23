const express = require('express');
const { Op } = require('sequelize');
const router = express.Router();
const sequelize = require('../models/db');
const Order = require('../models/Order');
const Product = require('../models/Product');
const AuditLog = require('../models/AuditLog');

// View all orders (with Pagination & Soft Delete filtering)
router.get('/', async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const offset = (page - 1) * limit;
    const showDeleted = req.query.deleted === 'true';

    // Filter condition based on is_deleted
    const whereCondition = showDeleted ? {} : { is_deleted: false };

    const { count, rows: orders } = await Order.findAndCountAll({
      where: whereCondition,
      include: [{ model: Product, attributes: ['name'] }],
      order: [['createdAt', 'DESC']],
      limit,
      offset
    });

    const totalPages = Math.ceil(count / limit);

    res.render('orders', {
      title: showDeleted ? 'Deleted Orders' : 'Orders',
      orders,
      currentPage: page,
      totalPages,
      showDeleted,
      error: null
    });
  } catch (error) {
    console.error(error);
    res.render('orders', {
      title: 'Orders',
      orders: [],
      currentPage: 1,
      totalPages: 1,
      showDeleted: false,
      error: 'Failed to load orders.'
    });
  }
});

// View create order form
router.get('/create', async (req, res) => {
  try {
    const products = await Product.findAll({ where: { stock: { [Op.gt]: 0 } } });
    res.render('create-order', { title: 'Create Order', products, error: null });
  } catch (error) {
    console.error(error);
    res.render('create-order', { title: 'Create Order', products: [], error: 'Failed to load products.' });
  }
});

// Handle create order with Transaction
router.post('/create', async (req, res) => {
  const t = await sequelize.transaction();

  try {
    const { productId, quantity } = req.body;

    if (!productId || !quantity || quantity < 1) {
      const products = await Product.findAll({ where: { stock: { [Op.gt]: 0 } } });
      await t.rollback();
      return res.render('create-order', {
        title: 'Create Order',
        products,
        error: 'Valid Product and Quantity are required.'
      });
    }

    const product = await Product.findByPk(productId, { transaction: t });
    if (!product) {
      throw new Error('Product not found');
    }

    if (product.stock < quantity) {
      const products = await Product.findAll({ where: { stock: { [Op.gt]: 0 } } });
      await t.rollback();
      return res.render('create-order', {
        title: 'Create Order',
        products,
        error: `Insufficient stock for ${product.name}. Available: ${product.stock}`
      });
    }

    const totalAmount = product.price * quantity;
    const custom_order_id = 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);

    const order = await Order.create({
      custom_order_id,
      productId,
      quantity: parseInt(quantity, 10),
      totalAmount,
      status: 'Pending'
    }, { transaction: t });

    // Deduct stock
    product.stock -= quantity;
    await product.save({ transaction: t });

    // Create Audit Log
    await AuditLog.create({
      action: 'ORDER_CREATED',
      entity_type: 'Order',
      entity_id: order.id,
      details: `Order created for product ${product.name} with quantity ${quantity}`
    }, { transaction: t });

    await t.commit(); // Commit transaction
    res.redirect('/orders');

  } catch (error) {
    if (!t.finished) {
      await t.rollback(); // Rollback on error
    }
    console.error('Transaction Failed, Rolled back:', error);
    res.redirect('/orders/create?error=Failed to create order');
  }
});

// Handle status update
router.post('/:id/update-status', async (req, res) => {
  try {
    const { status } = req.body;
    if (!['Pending', 'Confirmed', 'Shipped', 'Delivered'].includes(status)) {
      throw new Error('Invalid status');
    }

    const order = await Order.findByPk(req.params.id);
    if (!order) throw new Error('Order not found');

    const oldStatus = order.status;
    order.status = status;
    await order.save();

    // Create Audit Log
    await AuditLog.create({
      action: 'ORDER_STATUS_UPDATED',
      entity_type: 'Order',
      entity_id: order.id,
      details: `Order status changed from ${oldStatus} to ${status}`
    });

    res.redirect('/orders');
  } catch (error) {
    console.error(error);
    res.redirect('/orders?error=Failed to update status');
  }
});

// Soft Delete Order
router.post('/:id/delete', async (req, res) => {
  try {
    const order = await Order.findByPk(req.params.id);
    if (!order) throw new Error('Order not found');

    order.is_deleted = true;
    await order.save();

    // Create Audit Log
    await AuditLog.create({
      action: 'ORDER_DELETED',
      entity_type: 'Order',
      entity_id: order.id,
      details: `Order softly deleted`
    });

    res.redirect('/orders');
  } catch (error) {
    console.error(error);
    res.redirect('/orders?error=Failed to delete order');
  }
});

module.exports = router;
