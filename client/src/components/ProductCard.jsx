import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Star, ShoppingCart, Loader2 } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product, onAddSuccess }) => {
    const { addToCart } = useCart();
    const [adding, setAdding] = useState(false);

    const handleAddToCart = async (e) => {
        e.preventDefault(); // Prevents navigating to product page when clicking add to cart button
        setAdding(true);
        const success = await addToCart(product, 1);
        setAdding(false);
        if (success && onAddSuccess) {
            onAddSuccess(`Added "${product.name}" to your cart!`);
        }
    };

    return (
        <div className="group relative flex flex-col w-full overflow-hidden rounded-2xl bg-white border border-slate-100 p-3 hover:shadow-xl hover:border-slate-200/50 transition-all duration-300">
            
            {/* Product Image & Hover Action */}
            <Link to={`/products/${product._id}`} className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-50">
                <img
                    src={product.images ? product.images[0] : product.image}
                    alt={product.name}
                    className="h-full w-full object-cover object-center transition-all duration-500 group-hover:scale-105"
                    loading="lazy"
                />
                
                {/* Category Pill Tag */}
                <span className="absolute top-3 left-3 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider bg-slate-900/80 backdrop-blur-md text-white rounded-lg">
                    {product.category}
                </span>
            </Link>

            {/* Product Meta */}
            <div className="flex flex-col flex-grow pt-4 pb-2 px-1">
                
                {/* Rating Stars row */}
                <div className="flex items-center gap-1 mb-1.5">
                    <div className="flex text-amber-400">
                        {[...Array(5)].map((_, i) => (
                            <Star 
                                key={i} 
                                className={`w-3.5 h-3.5 ${i < Math.floor(product.rating || 4.5) ? 'fill-current' : 'text-slate-200'}`} 
                            />
                        ))}
                    </div>
                    <span className="text-[11px] font-semibold text-slate-500 pt-0.5">({product.numReviews || 12})</span>
                </div>

                {/* Product Name Title */}
                <Link to={`/products/${product._id}`} className="text-sm font-bold text-slate-800 hover:text-violet-600 transition-colors line-clamp-1">
                    {product.name}
                </Link>

                {/* Product Short Description */}
                <p className="text-xs text-slate-400 mt-1 line-clamp-2 leading-relaxed flex-grow">
                    {product.description}
                </p>

                {/* Price and Add to Cart Row */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-50">
                    <span className="text-base font-extrabold text-slate-900">${product.price}</span>
                    
                    <button
                        onClick={handleAddToCart}
                        disabled={adding}
                        className="flex items-center justify-center p-2 rounded-xl bg-violet-50 text-violet-700 hover:bg-violet-600 hover:text-white hover:shadow-md hover:shadow-violet-200 disabled:bg-slate-100 disabled:text-slate-400 transition-all duration-300 active:scale-95"
                        title="Add to cart"
                    >
                        {adding ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <ShoppingCart className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </div>

        </div>
    );
};

export default ProductCard;
