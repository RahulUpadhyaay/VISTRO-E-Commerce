require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const bcrypt = require('bcryptjs');

const { connectDB } = require('./server/config/db');
const User = require('./server/models/User');
const Product = require('./server/models/Product');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static frontend files from React's dist directory (production build)
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// API Routes
app.use('/api/auth', require('./server/routes/authRoutes'));
app.use('/api/products', require('./server/routes/productRoutes'));
app.use('/api/cart', require('./server/routes/cartRoutes'));
app.use('/api/addresses', require('./server/routes/addressRoutes'));
app.use('/api/orders', require('./server/routes/orderRoutes'));

// Fallback middleware for any non-API routes (serves React index.html to support React Router)
app.use((req, res) => {
    // If client build exists, serve it
    const distPath = path.join(__dirname, 'client', 'dist', 'index.html');
    const fs = require('fs');
    if (fs.existsSync(distPath)) {
        res.sendFile(distPath);
    } else {
        // Fallback for dev mode when frontend build is not generated yet
        res.status(200).send('🚀 Gravity Luxe E-Commerce API is running! Access frontend via dev server (port 5173).');
    }
});

// Database Seeding Logic
async function seedDatabase() {
    try {
        // 1. Seed Products
        const productsCount = (await Product.find({})).length;
        if (productsCount === 0) {
            console.log('🌱 Database products catalog is empty. Seeding products...');
            const seedProducts = require('./server/data/products.json');
            for (const prod of seedProducts) {
                await Product.create(prod);
            }
            console.log(`✅ Successfully seeded ${seedProducts.length} premium products!`);
        } else {
            console.log(`ℹ️  Products catalog already seeded (${productsCount} items).`);
        }
        
        // 2. Seed Test Accounts
        // Admin Account check
        const adminEmail = 'admin@gravity.com';
        const adminExists = await User.findOne({ email: adminEmail });
        if (!adminExists) {
            console.log('🌱 Seeding default administrator account...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('AdminPass123!', salt);
            await User.create({
                name: 'Luxe Administrator',
                email: adminEmail,
                password: hashedPassword,
                isAdmin: true
            });
            console.log(`✅ Seeding complete! Admin login: ${adminEmail} / AdminPass123!`);
        }
        
        // Customer Account check
        const customerEmail = 'customer@gravity.com';
        const customerExists = await User.findOne({ email: customerEmail });
        if (!customerExists) {
            console.log('🌱 Seeding default test customer account...');
            const salt = await bcrypt.genSalt(10);
            const hashedPassword = await bcrypt.hash('CustomerPass123!', salt);
            await User.create({
                name: 'Julian Veloce',
                email: customerEmail,
                password: hashedPassword,
                isAdmin: false
            });
            console.log(`✅ Seeding complete! Customer login: ${customerEmail} / CustomerPass123!`);
        }
    } catch (err) {
        console.error('❌ Database seeding failed:', err.message);
    }
}

// Bootstrap Server & DB
async function startServer() {
    await connectDB();
    await seedDatabase();
    
    app.listen(PORT, () => {
        console.log(`🚀 Backend server successfully started on port ${PORT}`);
        console.log(`🔗 API endpoint ready at: http://localhost:${PORT}/api`);
    });
}

startServer();