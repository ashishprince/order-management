require('dotenv').config();
const express = require('express');
const path = require('path');
const sequelize = require('./src/models/db');
require('./src/models/Product'); // Ensure models are loaded
require('./src/models/Order');
require('./src/models/AuditLog');

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'src', 'public'))); // Note the path change to src/public

// EJS Setup
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'src', 'views'));

// Import Routes
const dashboardRoutes = require('./src/routes/dashboardRoutes');
const productRoutes = require('./src/routes/productRoutes');
const orderRoutes = require('./src/routes/orderRoutes');
const auditRoutes = require('./src/routes/auditRoutes');

// Use Routes
app.use('/', dashboardRoutes);
app.use('/products', productRoutes);
app.use('/orders', orderRoutes);
app.use('/audit', auditRoutes);

// Database Connection & Server Start
const PORT = process.env.PORT || 3000;

// alter: true updates the tables to match models (adds missing columns, updates constraints)
sequelize.sync({ alter: true })
  .then(() => {
    console.log('Database synced successfully with strict constraints');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Unable to connect to or sync database:', err);
  });
