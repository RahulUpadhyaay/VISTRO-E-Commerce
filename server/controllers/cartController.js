const Cart = require('../models/Cart');

// Helper to get or create an empty cart for a user
async function getOrCreateCart(userId) {
    let cart = await Cart.findOne({ userId });
    if (!cart) {
        cart = await Cart.create({ userId, items: [] });
    }
    return cart;
}

// @route   GET /api/cart
// @desc    Get user's cart items
exports.getCart = async (req, res) => {
    try {
        const cart = await getOrCreateCart(req.user.id);
        res.json(cart);
    } catch (err) {
        console.error('Get cart error:', err.message);
        res.status(500).json({ msg: 'Internal server error loading cart.' });
    }
};

// @route   POST /api/cart/add
// @desc    Add product to cart
exports.addToCart = async (req, res) => {
    const { productId, name, price, image, quantity } = req.body;
    
    if (!productId || !name || price === undefined) {
        return res.status(400).json({ msg: 'Product details are incomplete.' });
    }
    
    const qty = parseInt(quantity) || 1;
    
    try {
        const cart = await getOrCreateCart(req.user.id);
        
        // Check if item already exists in cart
        const existingItemIndex = cart.items.findIndex(item => item.productId === productId);
        
        if (existingItemIndex > -1) {
            // Increment quantity
            cart.items[existingItemIndex].quantity += qty;
        } else {
            // Push new item
            cart.items.push({ productId, name, price, image, quantity: qty });
        }
        
        await Cart.updateOne({ userId: req.user.id }, { items: cart.items });
        res.json(cart);
    } catch (err) {
        console.error('Add to cart error:', err.message);
        res.status(500).json({ msg: 'Internal server error adding item to cart.' });
    }
};

// @route   PUT /api/cart/update
// @desc    Update cart item quantity
exports.updateCartItemQuantity = async (req, res) => {
    const { productId, quantity } = req.body;
    
    if (!productId || quantity === undefined) {
        return res.status(400).json({ msg: 'Product ID and quantity are required.' });
    }
    
    const qty = parseInt(quantity);
    
    try {
        const cart = await getOrCreateCart(req.user.id);
        
        const itemIndex = cart.items.findIndex(item => item.productId === productId);
        if (itemIndex === -1) {
            return res.status(404).json({ msg: 'Item not found in cart.' });
        }
        
        if (qty <= 0) {
            // Remove item if quantity is zero or less
            cart.items.splice(itemIndex, 1);
        } else {
            // Update quantity
            cart.items[itemIndex].quantity = qty;
        }
        
        await Cart.updateOne({ userId: req.user.id }, { items: cart.items });
        res.json(cart);
    } catch (err) {
        console.error('Update cart item error:', err.message);
        res.status(500).json({ msg: 'Internal server error updating cart quantity.' });
    }
};

// @route   DELETE /api/cart/remove/:productId
// @desc    Remove an item from cart
exports.removeFromCart = async (req, res) => {
    const { productId } = req.params;
    
    try {
        const cart = await getOrCreateCart(req.user.id);
        
        cart.items = cart.items.filter(item => item.productId !== productId);
        
        await Cart.updateOne({ userId: req.user.id }, { items: cart.items });
        res.json(cart);
    } catch (err) {
        console.error('Remove from cart error:', err.message);
        res.status(500).json({ msg: 'Internal server error removing item.' });
    }
};

// @route   POST /api/cart/merge
// @desc    Merge guest cart items with user cart upon login
exports.mergeCart = async (req, res) => {
    const { guestCartItems } = req.body; // Array of { productId, name, price, image, quantity }
    
    if (!guestCartItems || !Array.isArray(guestCartItems)) {
        return res.status(400).json({ msg: 'Guest cart items must be a valid array.' });
    }
    
    try {
        const cart = await getOrCreateCart(req.user.id);
        
        for (const guestItem of guestCartItems) {
            const existingItemIndex = cart.items.findIndex(item => item.productId === guestItem.productId);
            
            if (existingItemIndex > -1) {
                // If it already exists, combine the quantity
                cart.items[existingItemIndex].quantity += (guestItem.quantity || 1);
            } else {
                // Add guest item to customer cart
                cart.items.push({
                    productId: guestItem.productId,
                    name: guestItem.name,
                    price: guestItem.price,
                    image: guestItem.image,
                    quantity: guestItem.quantity || 1
                });
            }
        }
        
        await Cart.updateOne({ userId: req.user.id }, { items: cart.items });
        res.json(cart);
    } catch (err) {
        console.error('Merge carts error:', err.message);
        res.status(500).json({ msg: 'Internal server error merging carts.' });
    }
};
