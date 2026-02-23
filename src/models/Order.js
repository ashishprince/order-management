const { DataTypes } = require('sequelize');
const sequelize = require('./db');
const Product = require('./Product');

const Order = sequelize.define('Order', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    custom_order_id: {
        type: DataTypes.STRING,
        unique: true, // Unique constraint
        allowNull: false
    },
    productId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: {
            model: Product,
            key: 'id'
        },
        // Strict foreign key integrity
        onDelete: 'RESTRICT',
        onUpdate: 'CASCADE'
    },
    quantity: {
        type: DataTypes.INTEGER,
        allowNull: false,
        validate: {
            min: 1 // CHECK constraint > 0
        }
    },
    totalAmount: {
        type: DataTypes.FLOAT,
        allowNull: false,
        validate: {
            min: 0
        }
    },
    status: {
        type: DataTypes.ENUM('Pending', 'Confirmed', 'Shipped', 'Delivered'),
        defaultValue: 'Pending'
    },
    is_deleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: true,
    tableName: 'orders',
    indexes: [
        {
            fields: ['productId'],
            name: 'idx_orders_product_id' // Index for fast lookups by product
        },
        {
            fields: ['createdAt'],
            name: 'idx_orders_created_at' // Index for time-based analytics
        },
        {
            fields: ['status'],
            name: 'idx_orders_status'     // Index for status filtering
        }
    ]
});

// Define Relationships with restrictions
Order.belongsTo(Product, { foreignKey: 'productId' });
Product.hasMany(Order, { foreignKey: 'productId' });

module.exports = Order;
