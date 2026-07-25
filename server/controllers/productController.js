const Product = require('../models/Product');

// @route   GET /api/products
// @desc    Get all products (with search, category filters, and sorting)
exports.getAllProducts = async (req, res) => {
    try {
        let products = await Product.find({});
        
        const { category, search, sortBy } = req.query;
        
        // 1. Filter by Category
        if (category && category !== 'All') {
            products = products.filter(p => p.category.toLowerCase() === category.toLowerCase());
        }
        
        // 2. Filter by Search Query
        if (search) {
            const query = search.toLowerCase().trim();
            products = products.filter(p => 
                p.name.toLowerCase().includes(query) || 
                p.description.toLowerCase().includes(query)
            );
        }
        
        // 3. Apply Sorting
        if (sortBy) {
            if (sortBy === 'priceAsc') {
                products.sort((a, b) => a.price - b.price);
            } else if (sortBy === 'priceDesc') {
                products.sort((a, b) => b.price - a.price);
            } else if (sortBy === 'ratingDesc') {
                products.sort((a, b) => b.rating - a.rating);
            } else if (sortBy === 'newest') {
                products.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
        }
        
        res.json(products);
    } catch (err) {
        console.error('Fetch products error:', err.message);
        res.status(500).json({ msg: 'Internal server error loading products list.' });
    }
};

// @route   GET /api/products/:id
// @desc    Get a single product details
exports.getProductById = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ msg: 'Product not found.' });
        }
        res.json(product);
    } catch (err) {
        console.error('Fetch product by ID error:', err.message);
        res.status(500).json({ msg: 'Internal server error loading product details.' });
    }
};

// @route   POST /api/products
// @desc    Create a product (Admin only)
exports.createProduct = async (req, res) => {
    const { name, description, longDescription, price, category, images, stock } = req.body;
    
    // Validations
    if (!name || !description || !price || !category) {
        return res.status(400).json({ msg: 'Please provide name, description, price, and category.' });
    }
    
    const parsedPrice = parseFloat(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
        return res.status(400).json({ msg: 'Price must be a positive number.' });
    }
    
    const parsedStock = parseInt(stock);
    if (stock !== undefined && (isNaN(parsedStock) || parsedStock < 0)) {
        return res.status(400).json({ msg: 'Stock must be a non-negative integer.' });
    }
    
    // Images fallback if none provided
    const productImages = images && images.length > 0 ? images : [
        'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60'
    ];
    
    try {
        const product = await Product.create({
            name,
            description,
            longDescription: longDescription || description,
            price: parsedPrice,
            category,
            images: productImages,
            stock: parsedStock === undefined ? 10 : parsedStock,
            rating: 5.0, // Default rating for new products
            numReviews: 0
        });
        
        res.status(201).json(product);
    } catch (err) {
        console.error('Create product error:', err.message);
        res.status(500).json({ msg: 'Internal server error adding product.' });
    }
};

// @route   POST /api/products/:id/reviews
// @desc    Create new review for a product
// @access  Private
exports.addProductReview = async (req, res) => {
    const { rating, comment } = req.body;
    
    if (rating === undefined || !comment) {
        return res.status(400).json({ msg: 'Please provide rating and comment.' });
    }
    
    const parsedRating = Number(rating);
    if (isNaN(parsedRating) || parsedRating < 1 || parsedRating > 5) {
        return res.status(400).json({ msg: 'Rating must be a number between 1 and 5.' });
    }
    
    try {
        const reviewData = {
            userId: req.user.id,
            userName: req.user.name,
            rating: parsedRating,
            comment: comment.trim()
        };
        
        const updatedProduct = await Product.addReview(req.params.id, reviewData);
        if (!updatedProduct) {
            return res.status(404).json({ msg: 'Product not found.' });
        }
        
        res.status(201).json({ msg: 'Review added successfully', product: updatedProduct });
    } catch (err) {
        console.error('Add review error:', err.message);
        if (err.message === 'Product already reviewed') {
            return res.status(400).json({ msg: err.message });
        }
        res.status(500).json({ msg: 'Internal server error adding review.' });
    }
};
