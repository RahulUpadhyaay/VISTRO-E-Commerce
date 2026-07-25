const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const jsonDb = require('../data/jsonDb');

// 1. Mongoose Schema definition
const orderItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    name: { type: String, required: true },
    price: { type: Number, required: true },
    quantity: { type: Number, required: true },
    image: { type: String }
}, { _id: false });

const orderAddressSchema = new mongoose.Schema({
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true }
}, { _id: false });

const orderSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    userEmail: { type: String, required: true },
    items: [orderItemSchema],
    shippingAddress: orderAddressSchema,
    subtotal: { type: Number, required: true },
    tax: { type: Number, required: true },
    total: { type: Number, required: true },
    status: { type: String, default: 'Pending' }
}, { timestamps: true });

const OrderMongo = mongoose.models.Order || mongoose.model('Order', orderSchema);

// 2. Unified Wrapper matching DB Mode
const Order = {
    find: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await OrderMongo.find(query).sort({ createdAt: -1 });
        } else {
            // Sort by createdAt descending
            const orders = jsonDb.find('orders', query);
            return orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }
    },
    
    findOne: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await OrderMongo.findOne(query);
        } else {
            return jsonDb.findOne('orders', query);
        }
    },
    
    findById: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await OrderMongo.findById(id);
        } else {
            return jsonDb.findById('orders', id);
        }
    },
    
    create: async (orderData) => {
        if (getDbMode() === 'mongodb') {
            return await OrderMongo.create(orderData);
        } else {
            return jsonDb.create('orders', orderData);
        }
    },
    
    findByIdAndUpdate: async (id, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await OrderMongo.findByIdAndUpdate(id, updateData, { new: true });
        } else {
            return jsonDb.findByIdAndUpdate('orders', id, updateData);
        }
    }
};

module.exports = Order;
