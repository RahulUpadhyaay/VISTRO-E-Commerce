const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const jsonDb = require('../data/jsonDb');

// 1. Mongoose Schema definition
const addressSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    street: { type: String, required: true },
    city: { type: String, required: true },
    state: { type: String, required: true },
    zipCode: { type: String, required: true },
    country: { type: String, required: true },
    isDefault: { type: Boolean, default: false }
}, { timestamps: true });

const AddressMongo = mongoose.models.Address || mongoose.model('Address', addressSchema);

// 2. Unified Wrapper matching DB Mode
const Address = {
    find: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.find(query);
        } else {
            return jsonDb.find('addresses', query);
        }
    },
    
    findOne: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.findOne(query);
        } else {
            return jsonDb.findOne('addresses', query);
        }
    },
    
    findById: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.findById(id);
        } else {
            return jsonDb.findById('addresses', id);
        }
    },
    
    create: async (addressData) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.create(addressData);
        } else {
            return jsonDb.create('addresses', addressData);
        }
    },
    
    findByIdAndUpdate: async (id, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.findByIdAndUpdate(id, updateData, { new: true });
        } else {
            return jsonDb.findByIdAndUpdate('addresses', id, updateData);
        }
    },
    
    findByIdAndDelete: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.findByIdAndDelete(id);
        } else {
            return jsonDb.findByIdAndDelete('addresses', id);
        }
    },
    
    updateMany: async (filter, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await AddressMongo.updateMany(filter, updateData);
        } else {
            // Find all matching in jsonDb and update
            const matches = jsonDb.find('addresses', filter);
            for (const match of matches) {
                jsonDb.findByIdAndUpdate('addresses', match._id, updateData);
            }
            return { modifiedCount: matches.length };
        }
    }
};

module.exports = Address;
