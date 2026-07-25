const mongoose = require('mongoose');
const { getDbMode } = require('../config/db');
const jsonDb = require('../data/jsonDb');

// 1. Mongoose Schema definition for MongoDB
const reviewSchema = new mongoose.Schema({
    userId: { type: String, required: true },
    userName: { type: String, required: true },
    rating: { type: Number, required: true },
    comment: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

const productSchema = new mongoose.Schema({
    name: { type: String, required: true },
    description: { type: String, required: true },
    longDescription: { type: String },
    price: { type: Number, required: true },
    category: { type: String, required: true },
    rating: { type: Number, default: 4.5 },
    numReviews: { type: Number, default: 0 },
    images: [{ type: String }],
    stock: { type: Number, default: 10 },
    reviews: [reviewSchema]
}, { timestamps: true });

const ProductMongo = mongoose.models.Product || mongoose.model('Product', productSchema);

// 2. Unified Wrapper matching DB Mode
const Product = {
    find: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.find(query);
        } else {
            return jsonDb.find('products', query);
        }
    },
    
    findOne: async (query = {}) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.findOne(query);
        } else {
            return jsonDb.findOne('products', query);
        }
    },
    
    findById: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.findById(id);
        } else {
            return jsonDb.findById('products', id);
        }
    },
    
    create: async (productData) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.create(productData);
        } else {
            return jsonDb.create('products', productData);
        }
    },
    
    findByIdAndUpdate: async (id, updateData) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.findByIdAndUpdate(id, updateData, { new: true });
        } else {
            return jsonDb.findByIdAndUpdate('products', id, updateData);
        }
    },
    
    findByIdAndDelete: async (id) => {
        if (getDbMode() === 'mongodb') {
            return await ProductMongo.findByIdAndDelete(id);
        } else {
            return jsonDb.findByIdAndDelete('products', id);
        }
    },

    addReview: async (id, reviewData) => {
        if (getDbMode() === 'mongodb') {
            const product = await ProductMongo.findById(id);
            if (!product) return null;
            
            const alreadyReviewed = product.reviews.find(
                r => r.userId === reviewData.userId
            );
            if (alreadyReviewed) {
                throw new Error('Product already reviewed');
            }
            
            product.reviews.push(reviewData);
            product.numReviews = product.reviews.length;
            product.rating = parseFloat((product.reviews.reduce((acc, item) => item.rating + acc, 0) / product.reviews.length).toFixed(1));
            
            await product.save();
            return product;
        } else {
            const product = await Product.findById(id);
            if (!product) return null;
            
            const reviews = product.reviews || [];
            const alreadyReviewed = reviews.find(r => r.userId === reviewData.userId);
            if (alreadyReviewed) {
                throw new Error('Product already reviewed');
            }
            
            const newReview = {
                ...reviewData,
                createdAt: new Date().toISOString()
            };
            const updatedReviews = [...reviews, newReview];
            const numReviews = updatedReviews.length;
            const rating = parseFloat((updatedReviews.reduce((acc, item) => item.rating + acc, 0) / numReviews).toFixed(1));
            
            return await Product.findByIdAndUpdate(id, {
                reviews: updatedReviews,
                numReviews,
                rating
            });
        }
    }
};

module.exports = Product;
