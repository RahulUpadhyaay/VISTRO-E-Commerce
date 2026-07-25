const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const jsonDb = require('../data/jsonDb');

// 1. Mongoose Schema definition
const cartItemSchema = new mongoose.Schema({
    productId: { type: String, required: true },
    name: { type: String },
    price: { type: Number },
    image: { type: String },
    quantity: { type: Number, default: 1 }
}, { _id: false });

const cartSchema = new mongoose.Schema({
    userId: { type: String, required: true, unique: true },
    items: [cartItemSchema]
}, { timestamps: true });

const CartMongo = mongoose.models.Cart || mongoose.model('Cart', cartSchema);

// 2. Unified Wrapper matching DB Mode
const Cart = {
    findOne: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await CartMongo.findOne(query);
        } else {
            return jsonDb.findOne('carts', query);
        }
    },
    
    create: async (cartData) => {
        if (getDbMode() === 'mongodb') {
            return await CartMongo.create(cartData);
        } else {
            return jsonDb.create('carts', cartData);
        }
    },
    
    updateOne: async (filter, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await CartMongo.updateOne(filter, updateData, { upsert: true });
        } else {
            return jsonDb.updateOne('carts', filter, updateData);
        }
    },
    
    deleteOne: async (filter) => {
        if (getDbMode() === 'mongodb') {
            return await CartMongo.deleteOne(filter);
        } else {
            return jsonDb.deleteOne('carts', filter);
        }
    }
};

module.exports = Cart;
