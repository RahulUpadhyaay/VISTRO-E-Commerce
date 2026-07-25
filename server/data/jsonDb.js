const fs = require('fs');
const path = require('path');

const dbPath = path.join(__dirname, 'db.json');

// Helper to initialize and read db.json
function readDb() {
    if (!fs.existsSync(dbPath)) {
        const initialData = {
            users: [],
            products: [],
            carts: [],
            addresses: [],
            orders: []
        };
        fs.writeFileSync(dbPath, JSON.stringify(initialData, null, 2), 'utf8');
        return initialData;
    }
    try {
        const content = fs.readFileSync(dbPath, 'utf8');
        return JSON.parse(content);
    } catch (err) {
        console.error('Error reading JSON DB file:', err);
        return { users: [], products: [], carts: [], addresses: [], orders: [] };
    }
}

// Helper to write db.json
function writeDb(data) {
    try {
        fs.writeFileSync(dbPath, JSON.stringify(data, null, 2), 'utf8');
    } catch (err) {
        console.error('Error writing JSON DB file:', err);
    }
}

// Basic CRUD operations mimicking Mongoose
const jsonDb = {
    find: (collectionName, filter = {}) => {
        const db = readDb();
        const items = db[collectionName] || [];
        
        // Filter elements
        return items.filter(item => {
            for (const key in filter) {
                if (filter[key] !== undefined && item[key] !== filter[key]) {
                    return false;
                }
            }
            return true;
        });
    },

    findOne: (collectionName, filter = {}) => {
        const items = jsonDb.find(collectionName, filter);
        return items.length > 0 ? items[0] : null;
    },

    findById: (collectionName, id) => {
        return jsonDb.findOne(collectionName, { _id: id });
    },

    create: (collectionName, itemData) => {
        const db = readDb();
        if (!db[collectionName]) {
            db[collectionName] = [];
        }
        
        // Create new item with ID and timestamps
        const newItem = {
            _id: 'local_' + Math.random().toString(36).substring(2, 11),
            ...itemData,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };
        
        db[collectionName].push(newItem);
        writeDb(db);
        return newItem;
    },

    findByIdAndUpdate: (collectionName, id, updateData) => {
        const db = readDb();
        const items = db[collectionName] || [];
        const index = items.findIndex(item => item._id === id);
        
        if (index === -1) return null;
        
        // Handle MongoDB style operators if any (like $set)
        const updates = updateData.$set ? updateData.$set : updateData;
        
        items[index] = {
            ...items[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        writeDb(db);
        return items[index];
    },

    updateOne: (collectionName, filter, updateData) => {
        const db = readDb();
        const items = db[collectionName] || [];
        
        const index = items.findIndex(item => {
            for (const key in filter) {
                if (item[key] !== filter[key]) return false;
            }
            return true;
        });
        
        if (index === -1) return null;
        
        const updates = updateData.$set ? updateData.$set : updateData;
        items[index] = {
            ...items[index],
            ...updates,
            updatedAt: new Date().toISOString()
        };
        
        writeDb(db);
        return items[index];
    },

    findByIdAndDelete: (collectionName, id) => {
        const db = readDb();
        const items = db[collectionName] || [];
        const index = items.findIndex(item => item._id === id);
        
        if (index === -1) return null;
        
        const deletedItem = items.splice(index, 1)[0];
        writeDb(db);
        return deletedItem;
    },

    deleteOne: (collectionName, filter) => {
        const db = readDb();
        const items = db[collectionName] || [];
        
        const index = items.findIndex(item => {
            for (const key in filter) {
                if (item[key] !== filter[key]) return false;
            }
            return true;
        });
        
        if (index === -1) return null;
        
        const deletedItem = items.splice(index, 1)[0];
        writeDb(db);
        return deletedItem;
    },
    
    deleteMany: (collectionName, filter) => {
        const db = readDb();
        const items = db[collectionName] || [];
        
        const beforeCount = items.length;
        const keptItems = items.filter(item => {
            for (const key in filter) {
                if (item[key] === filter[key]) return false;
            }
            return true;
        });
        
        db[collectionName] = keptItems;
        writeDb(db);
        return { deletedCount: beforeCount - keptItems.length };
    }
};

module.exports = jsonDb;
