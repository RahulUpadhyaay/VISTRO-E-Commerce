const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const jsonDb = require('../data/jsonDb');

// 1. Mongoose Schema definition for MongoDB
const userSchema = new mongoose.Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    isAdmin: { type: Boolean, default: false }
}, { timestamps: true });

const UserMongo = mongoose.models.User || mongoose.model('User', userSchema);

// 2. Unified Wrapper matching DB Mode
const User = {
    find: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.find(query);
        } else {
            return jsonDb.find('users', query);
        }
    },
    
    findOne: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.findOne(query);
        } else {
            return jsonDb.findOne('users', query);
        }
    },
    
    findById: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.findById(id);
        } else {
            return jsonDb.findById('users', id);
        }
    },
    
    create: async (userData) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.create(userData);
        } else {
            return jsonDb.create('users', userData);
        }
    },
    
    findByIdAndUpdate: async (id, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.findByIdAndUpdate(id, updateData, { new: true });
        } else {
            return jsonDb.findByIdAndUpdate('users', id, updateData);
        }
    },
    
    findByIdAndDelete: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await UserMongo.findByIdAndDelete(id);
        } else {
            return jsonDb.findByIdAndDelete('users', id);
        }
    }
};

module.exports = User;
