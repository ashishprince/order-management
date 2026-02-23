const express = require('express');
const router = express.Router();
const sequelize = require('../models/db');
const { Op } = require('sequelize');
const Product = require('../models/Product');
const Order = require('../models/Order');

// Dashboard Home with SQL Aggregation
router.get('/', async (req, res) => {
  try {
    // 1. Total Products
    const totalProducts = await Product.count();

    // 2. Total Orders (excluding soft deleted)
    const totalOrders = await Order.count({ where: { is_deleted: false } });

    // 3. Total Revenue (SQL Aggregation SUM)
    const revenueResult = await Order.sum('totalAmount', { where: { is_deleted: false } });
    const totalRevenue = revenueResult || 0;

    // 4. Low stock products (stock < 5)
    const lowStockProducts = await Product.findAll({
      where: { stock: { [Op.lt]: 5 } },
      order: [['stock', 'ASC']],
      limit: 5
    });

    // 5. Most sold product (Raw SQL string mapping or Aggregate group by)
    // Using simple raw query for advanced group by
    const mostSoldQuery = `
      SELECT p.name, SUM(o.quantity) as total_sold
      FROM orders o
      JOIN products p ON o."productId" = p.id
      WHERE o.is_deleted = false
      GROUP BY p.id, p.name
      ORDER BY total_sold DESC
      LIMIT 1;
    `;
    const [mostSoldResult] = await sequelize.query(mostSoldQuery);
    const mostSoldProduct = mostSoldResult.length > 0 ? mostSoldResult[0] : null;

    // 6. Revenue grouped by month (Current Year)
    const revenueByMonthQuery = `
      SELECT EXTRACT(MONTH FROM "createdAt") AS month, SUM("totalAmount") as revenue
      FROM orders
      WHERE is_deleted = false AND EXTRACT(YEAR FROM "createdAt") = EXTRACT(YEAR FROM CURRENT_DATE)
      GROUP BY month
      ORDER BY month;
    `;
    const [revenueByMonth] = await sequelize.query(revenueByMonthQuery);

    res.render('dashboard', {
      title: 'Dashboard',
      totalProducts,
      totalOrders,
      totalRevenue,
      lowStockProducts,
      mostSoldProduct,
      revenueByMonth,
      error: null
    });
  } catch (error) {
    console.error(error);
    res.render('dashboard', {
      title: 'Dashboard',
      totalProducts: 0,
      totalOrders: 0,
      totalRevenue: 0,
      lowStockProducts: [],
      mostSoldProduct: null,
      revenueByMonth: [],
      error: 'Failed to load dashboard data.'
    });
  }
});

module.exports = router;
