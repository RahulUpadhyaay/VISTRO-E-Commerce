const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'gravity_luxe_secret_key_987654321';

// Protect standard routes (User Login required)
function auth(req, res, next) {
    const authHeader = req.header('Authorization');
    
    // Check if token exists
    if (!authHeader) {
        return res.status(401).json({ msg: 'No token, authorization denied.' });
    }
    
    // Check if it follows Bearer format
    const parts = authHeader.split(' ');
    if (parts.length !== 2 || parts[0] !== 'Bearer') {
        return res.status(401).json({ msg: 'Token format is invalid. Use "Bearer <token>".' });
    }
    
    const token = parts[1];
    
    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded.user; // Contains id, name, email, isAdmin
        next();
    } catch (err) {
        console.error('JWT Verification Error:', err.message);
        res.status(401).json({ msg: 'Session expired or token is invalid.' });
    }
}

// Protect Admin-Only routes
function adminAuth(req, res, next) {
    if (!req.user) {
        return res.status(401).json({ msg: 'Authorization required.' });
    }
    
    if (!req.user.isAdmin) {
        return res.status(403).json({ msg: 'Access denied. Administrative privileges required.' });
    }
    
    next();
}

module.exports = {
    auth,
    adminAuth,
    JWT_SECRET
};
