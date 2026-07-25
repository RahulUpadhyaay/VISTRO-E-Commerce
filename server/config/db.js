const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

let dbMode = 'mongodb'; // 'mongodb' or 'json'

async function connectDB() {
    const mongoURI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/gravity_luxe';
    
    try {
        console.log(`Connecting to MongoDB at: ${mongoURI}...`);
        // We set a short buffer/timeout (3 seconds) for local development so it doesn't hang forever if MongoDB is offline
        await mongoose.connect(mongoURI, {
            serverSelectionTimeoutMS: 3000, 
        });
        dbMode = 'mongodb';
        console.log('✅ Connected to MongoDB successfully!');
    } catch (err) {
        console.warn('⚠️  Could not connect to MongoDB. (Is MongoDB running?)');
        console.warn('💡 Falling back to high-performance local JSON file database...');
        dbMode = 'json';
        
        // Ensure data directory exists for JSON DB fallback
        const dataDir = path.join(__dirname, '..', 'data');
        if (!fs.existsSync(dataDir)) {
            fs.mkdirSync(dataDir, { recursive: true });
        }
    }
    
    return { mode: dbMode };
}

function getDbMode() {
    return dbMode;
}

module.exports = {
    connectDB,
    getDbMode
};
