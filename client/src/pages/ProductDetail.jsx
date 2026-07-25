import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Star, ShoppingCart, Loader2, ArrowLeft, Check, Shield, RotateCcw } from 'lucide-react';
import { useCart } from '../context/CartContext';
import Toast from '../components/Toast';

const ProductDetail = () => {
    const { id } = useParams();
    const { addToCart } = useCart();
    
    // States
    const [product, setProduct] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState('');
    const [quantity, setQuantity] = useState(1);
    const [adding, setAdding] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);
    const [activeTab, setActiveTab] = useState('description');

    // Fetch product by ID on mount
    useEffect(() => {
        const fetchProduct = async () => {
            setLoading(true);
            try {
                const response = await fetch(`/api/products/${id}`);
                if (response.ok) {
                    const data = await response.json();
                    setProduct(data);
                    setSelectedImage(data.images ? data.images[0] : '');
                } else {
                    console.error('Product not found.');
                }
            } catch (err) {
                console.error('Error loading product details:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchProduct();
    }, [id]);

    const handleAddToCart = async () => {
        if (!product) return;
        setAdding(true);
        const success = await addToCart(product, quantity);
        setAdding(false);
        if (success) {
            setToastMessage(`Added ${quantity}x "${product.name}" to your cart!`);
        }
    };

    const handleIncrement = () => {
        if (quantity < (product?.stock || 10)) {
            setQuantity(prev => prev + 1);
        }
    };

    const handleDecrement = () => {
        if (quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-violet-600" />
                <p className="text-sm text-slate-400 font-medium">Loading premium product details...</p>
            </div>
        );
    }

    if (!product) {
        return (
            <div className="mx-auto max-w-7xl px-4 py-16 text-center">
                <h3 className="text-xl font-bold text-slate-800">Product not found</h3>
                <p className="text-slate-400 text-sm mt-1">The catalog item you requested does not exist or has been removed.</p>
                <Link to="/products" className="inline-flex items-center gap-1.5 mt-6 rounded-xl bg-violet-600 text-white px-5 py-2.5 text-xs font-semibold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Catalogue
                </Link>
            </div>
        );
    }

    // Default mock reviews to display for seeded products before any user review is created
    const defaultReviews = [
        { 
            _id: "m1",
            userName: "Aarav Sharma", 
            rating: 5, 
            comment: "Absolutely stunning product! The build quality is top-notch, feels very premium and matches the Vistro standard. Exceeds expectations.", 
            createdAt: "2026-07-15T08:30:00.000Z" 
        },
        { 
            _id: "m2",
            userName: "Priya Patel", 
            rating: 4, 
            comment: "Very good value for money. Looks extremely sleek in my living room. Shipping was fast.", 
            createdAt: "2026-07-20T14:15:00.000Z" 
        },
        { 
            _id: "m3",
            userName: "Rohan Das", 
            rating: 5, 
            comment: "Vistro delivery was fast, and the packaging was excellent. The product works like a charm. Highly recommended!", 
            createdAt: "2026-07-22T19:45:00.000Z" 
        }
    ];

    const actualReviews = product.reviews || [];
    const hasUserReviews = actualReviews.length > 0;
    const reviewsList = hasUserReviews ? actualReviews : (product.numReviews > 0 ? defaultReviews : []);
    const reviewCount = hasUserReviews ? actualReviews.length : (product.numReviews || 0);

    // Compute star distribution percentages
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviewsList.forEach(r => {
        const ratingVal = Math.round(r.rating);
        if (distribution[ratingVal] !== undefined) {
            distribution[ratingVal]++;
        }
    });

    const getDistributionPercent = (stars) => {
        const total = reviewsList.length;
        if (total === 0) return 0;
        return Math.round((distribution[stars] / total) * 100);
    };

    return (
        <div className="font-sans min-h-screen py-10 bg-slate-50/20 text-left">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                
                {/* Back to Shop Link */}
                <Link to="/products" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-violet-600 mb-8 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Shop Catalogue
                </Link>

                {/* Product Detail Main Block */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                    
                    {/* Left: Images Column */}
                    <div className="space-y-4">
                        
                        {/* Main Large Image Display */}
                        <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-50 relative">
                            <img
                                src={selectedImage || 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60'}
                                alt={product.name}
                                className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-105"
                            />
                        </div>

                        {/* Smaller Image Thumbnails list */}
                        {product.images && product.images.length > 1 && (
                            <div className="grid grid-cols-4 gap-3">
                                {product.images.map((img, index) => (
                                    <button
                                        key={index}
                                        onClick={() => setSelectedImage(img)}
                                        className={`aspect-square rounded-xl overflow-hidden border-2 bg-slate-50/50 hover:opacity-100 transition-all ${
                                            selectedImage === img 
                                                ? 'border-violet-600 scale-[0.98]' 
                                                : 'border-slate-200 opacity-70 hover:border-slate-300'
                                        }`}
                                    >
                                        <img 
                                            src={img} 
                                            alt={`Thumbnail ${index + 1}`} 
                                            className="w-full h-full object-cover" 
                                        />
                                    </button>
                                ))}
                            </div>
                        )}

                    </div>

                    {/* Right: Info Column */}
                    <div className="flex flex-col h-full space-y-6">
                        
                        {/* Category and Stock Row */}
                        <div className="flex items-center justify-between gap-4">
                            <span className="px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-bold uppercase tracking-wider">
                                {product.category}
                            </span>
                            
                            {/* Stock Indicator */}
                            {product.stock > 0 ? (
                                <span className={`flex items-center gap-1 text-xs font-bold ${product.stock <= 5 ? 'text-amber-600' : 'text-emerald-600'}`}>
                                    <Check className="w-4 h-4" />
                                    {product.stock <= 5 ? `Only ${product.stock} left in stock!` : 'In Stock & Ready'}
                                </span>
                            ) : (
                                <span className="text-xs font-bold text-rose-600">Out of Stock</span>
                            )}
                        </div>

                        {/* Title Name */}
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-800 tracking-tight leading-snug">
                            {product.name}
                        </h1>

                        {/* Ratings reviews row */}
                        <div className="flex items-center gap-2">
                            <div className="flex text-amber-400">
                                {[...Array(5)].map((_, i) => (
                                    <Star 
                                        key={i} 
                                        className={`w-4 h-4 ${i < Math.floor(product.rating || 4.5) ? 'fill-current' : 'text-slate-200'}`} 
                                    />
                                ))}
                            </div>
                            <span className="text-sm font-semibold text-slate-500 pt-0.5">
                                {product.rating || 4.5} score ({reviewCount} customer reviews)
                            </span>
                        </div>

                        {/* Pricing Banner */}
                        <div className="py-3 border-y border-slate-100 flex items-center justify-between">
                            <div>
                                <span className="text-xs text-slate-400">Vistro Deal Price</span>
                                <p className="text-3xl font-extrabold text-slate-900">${product.price}</p>
                            </div>
                            <span className="text-xs text-slate-400">VAT (8%) included at checkout</span>
                        </div>

                        {/* Brief Description */}
                        <p className="text-sm leading-relaxed text-slate-500">
                            {product.description}
                        </p>

                        {/* Interactive Quantity & Add Section */}
                        {product.stock > 0 ? (
                            <div className="flex items-center gap-4 pt-2">
                                
                                {/* Quantity Increment controls */}
                                <div className="flex items-center rounded-xl border border-slate-200 p-1 bg-slate-50/50">
                                    <button
                                        onClick={handleDecrement}
                                        className="h-9 w-9 flex items-center justify-center font-bold rounded-lg text-slate-500 hover:bg-white active:bg-slate-100 transition-colors cursor-pointer"
                                        disabled={quantity <= 1}
                                    >
                                        -
                                    </button>
                                    <span className="w-10 text-center text-sm font-bold text-slate-800">
                                        {quantity}
                                    </span>
                                    <button
                                        onClick={handleIncrement}
                                        className="h-9 w-9 flex items-center justify-center font-bold rounded-lg text-slate-500 hover:bg-white active:bg-slate-100 transition-colors cursor-pointer"
                                        disabled={quantity >= product.stock}
                                    >
                                        +
                                    </button>
                                </div>

                                {/* Main Add button */}
                                <button
                                    onClick={handleAddToCart}
                                    disabled={adding}
                                    className="flex-grow flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-6 shadow-md shadow-violet-200 transition-all duration-300 active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none cursor-pointer"
                                >
                                    {adding ? (
                                        <Loader2 className="w-5 h-5 animate-spin" />
                                    ) : (
                                        <ShoppingCart className="w-5 h-5" />
                                    )}
                                    Add to Shopping Cart
                                </button>
                            </div>
                        ) : null}

                        {/* Warranty & Badges footer */}
                        <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-100 text-xs text-slate-400">
                            <div className="flex items-center gap-2">
                                <Shield className="w-4 h-4 text-violet-600" />
                                <span>2-Year Vistro Warranty</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <RotateCcw className="w-4 h-4 text-violet-600" />
                                <span>7-Day Easy Returns Policy</span>
                            </div>
                        </div>

                    </div>
                </div>

                {/* Lower Detail Tabs: Deep spec sheets & reviews */}
                <div className="mt-12 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
                    <div className="border-b border-slate-100 flex gap-6 text-sm font-bold mb-6 overflow-x-auto scrollbar-none">
                        <button
                            onClick={() => setActiveTab('description')}
                            className={`pb-3 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                                activeTab === 'description' 
                                    ? 'border-violet-600 text-slate-800' 
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Deep Description
                        </button>
                        <button
                            onClick={() => setActiveTab('specs')}
                            className={`pb-3 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                                activeTab === 'specs' 
                                    ? 'border-violet-600 text-slate-800' 
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Technical Specifications
                        </button>
                        <button
                            onClick={() => setActiveTab('reviews')}
                            className={`pb-3 border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                                activeTab === 'reviews' 
                                    ? 'border-violet-600 text-slate-800' 
                                    : 'border-transparent text-slate-400 hover:text-slate-600'
                            }`}
                        >
                            Customer Reviews ({reviewCount})
                        </button>
                    </div>

                    {/* Tab contents */}
                    {activeTab === 'description' && (
                        <div className="text-slate-500 text-sm leading-relaxed space-y-4 max-w-4xl">
                            <p>{product.longDescription || product.description}</p>
                            <p>
                                Vistro products are characterized by exceptional design standards, premium materials, and technical integration. Our team ensures that each item passes a rigorous check for structural integrity and physical endurance before being shipped to customers.
                            </p>
                        </div>
                    )}

                    {activeTab === 'specs' && (
                        <div className="max-w-2xl text-sm">
                            <table className="w-full text-slate-600 border-collapse">
                                <tbody>
                                    <tr className="border-b border-slate-100"><td className="py-2.5 font-bold text-slate-800 w-1/3">Model Line</td><td className="py-2.5">{product.name} (Vistro Reference)</td></tr>
                                    <tr className="border-b border-slate-100"><td className="py-2.5 font-bold text-slate-800">Category</td><td className="py-2.5">{product.category} Series</td></tr>
                                    <tr className="border-b border-slate-100"><td className="py-2.5 font-bold text-slate-800">Composition</td><td className="py-2.5">Premium Durable Materials</td></tr>
                                    <tr className="border-b border-slate-100"><td className="py-2.5 font-bold text-slate-800">Operational Stock</td><td className="py-2.5">{product.stock} items remaining</td></tr>
                                    <tr className="border-b border-slate-100"><td className="py-2.5 font-bold text-slate-800">Quality Standard</td><td className="py-2.5">Vistro Certified Premium Quality</td></tr>
                                </tbody>
                            </table>
                        </div>
                    )}

                    {activeTab === 'reviews' && (
                        <div className="space-y-8">
                            
                            {/* Ratings Summary Row */}
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center pb-6 border-b border-slate-100">
                                
                                {/* Big Score card */}
                                <div className="text-center md:border-r md:border-slate-100 py-2">
                                    <p className="text-5xl font-black text-slate-800">{product.rating || 4.5}</p>
                                    <div className="flex justify-center text-amber-400 my-2">
                                        {[...Array(5)].map((_, i) => (
                                            <Star 
                                                key={i} 
                                                className={`w-5 h-5 ${i < Math.floor(product.rating || 4.5) ? 'fill-current' : 'text-slate-200'}`} 
                                            />
                                        ))}
                                    </div>
                                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Product Rating Score</p>
                                </div>

                                {/* Distribution progress bars */}
                                <div className="col-span-2 space-y-2">
                                    {[5, 4, 3, 2, 1].map((stars) => {
                                        const percent = getDistributionPercent(stars);
                                        return (
                                            <div key={stars} className="flex items-center gap-3 text-xs font-semibold text-slate-500">
                                                <span className="w-12 text-right">{stars} Star</span>
                                                <div className="flex-grow h-2 bg-slate-100 rounded-full overflow-hidden">
                                                    <div 
                                                        className="h-full bg-violet-600 rounded-full transition-all duration-500" 
                                                        style={{ width: `${percent}%` }}
                                                    ></div>
                                                </div>
                                                <span className="w-8 text-left">{percent}%</span>
                                            </div>
                                        );
                                    })}
                                </div>

                            </div>

                            {/* Reviews list */}
                            <div className="space-y-6">
                                {reviewsList.length > 0 ? (
                                    reviewsList.map((review, idx) => (
                                        <div key={review._id || idx} className="pb-6 border-b border-slate-100 last:border-b-0 space-y-2 flex gap-4 items-start">
                                            {/* Avatar */}
                                            <div className="flex-shrink-0 h-10 w-10 rounded-full bg-violet-100 text-violet-700 flex items-center justify-center font-bold text-sm uppercase">
                                                {review.userName.charAt(0)}
                                            </div>
                                            {/* Review Content */}
                                            <div className="flex-grow space-y-1">
                                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                                                    <p className="text-sm font-bold text-slate-800">{review.userName}</p>
                                                    <span className="text-xs text-slate-400 font-medium">
                                                        {new Date(review.createdAt).toLocaleDateString(undefined, {
                                                            year: 'numeric',
                                                            month: 'long',
                                                            day: 'numeric'
                                                        })}
                                                    </span>
                                                </div>
                                                <div className="flex text-amber-400">
                                                    {[...Array(5)].map((_, i) => (
                                                        <Star 
                                                            key={i} 
                                                            className={`w-3.5 h-3.5 ${i < review.rating ? 'fill-current' : 'text-slate-200'}`} 
                                                        />
                                                    ))}
                                                </div>
                                                <p className="text-sm text-slate-600 leading-relaxed pt-1">
                                                    {review.comment}
                                                </p>
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="py-6 text-center text-slate-400">
                                        <p className="text-sm font-medium">No reviews yet for this product.</p>
                                        <p className="text-xs mt-0.5">Purchased this item? Submit your review in your dashboard after delivery!</p>
                                    </div>
                                )}
                            </div>

                        </div>
                    )}
                </div>

            </div>

            {/* Dynamic Alert Banner */}
            {toastMessage && (
                <Toast 
                    message={toastMessage} 
                    onClose={() => setToastMessage(null)} 
                />
            )}
        </div>
    );
};

export default ProductDetail;
