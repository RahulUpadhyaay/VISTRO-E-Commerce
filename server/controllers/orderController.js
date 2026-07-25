const Order = require('../models/Order');
const Cart = require('../models/Cart');

// @route   POST /api/orders
// @desc    Create a new customer order (Checkout)
exports.createOrder = async (req, res) => {
    const { items, shippingAddress, subtotal, tax, total } = req.body;
    
    if (!items || items.length === 0) {
        return res.status(400).json({ msg: 'Cannot place order. Your shopping cart is empty.' });
    }
    
    if (!shippingAddress || !shippingAddress.street || !shippingAddress.city || !shippingAddress.state || !shippingAddress.zipCode || !shippingAddress.country) {
        return res.status(400).json({ msg: 'Please provide a complete shipping address.' });
    }
    
    try {
        // Create Order
        const newOrder = await Order.create({
            userId: req.user.id,
            userName: req.user.name,
            userEmail: req.user.email,
            items,
            shippingAddress,
            subtotal,
            tax,
            total,
            status: 'Processing' // Initial checkout status
        });
        
        // Empty the user's cart in the database
        await Cart.updateOne({ userId: req.user.id }, { items: [] });
        
        res.status(201).json(newOrder);
    } catch (err) {
        console.error('Checkout error:', err.message);
        res.status(500).json({ msg: 'Internal server error processing checkout.' });
    }
};

// @route   GET /api/orders/my-orders
// @desc    Get order history for logged-in user
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ userId: req.user.id });
        res.json(orders);
    } catch (err) {
        console.error('Fetch customer orders error:', err.message);
        res.status(500).json({ msg: 'Internal server error loading order history.' });
    }
};

// @route   GET /api/orders/admin/all
// @desc    Get all orders across the store (Admin only)
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({});
        res.json(orders);
    } catch (err) {
        console.error('Fetch all store orders error:', err.message);
        res.status(500).json({ msg: 'Internal server error retrieving transaction list.' });
    }
};

// @route   PUT /api/orders/:id/status
// @desc    Update order status (For customer demo delivered, and admin)
// @access  Private
exports.updateOrderStatus = async (req, res) => {
    const { status } = req.body;
    
    if (!status) {
        return res.status(400).json({ msg: 'Please provide status.' });
    }
    
    try {
        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ msg: 'Order not found.' });
        }
        
        // Safety guard: only order owner or admins can update status
        if (order.userId !== req.user.id && !req.user.isAdmin) {
            return res.status(401).json({ msg: 'Not authorized.' });
        }
        
        const updatedOrder = await Order.findByIdAndUpdate(req.params.id, { status });
        res.json(updatedOrder);
    } catch (err) {
        console.error('Update order status error:', err.message);
        res.status(500).json({ msg: 'Internal server error updating order status.' });
    }
};
