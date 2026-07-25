import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, ShoppingBag, Plus, Minus, Loader2, ArrowRight } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Toast from '../components/Toast';

const Cart = () => {
    const { cartItems, updateQuantity, removeFromCart, subtotal, tax, shipping, total, loading } = useCart();
    const { user } = useAuth();
    const navigate = useNavigate();

    const [updatingId, setUpdatingId] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);

    const handleQtyChange = async (productId, currentQty, amount) => {
        setUpdatingId(productId);
        const newQty = currentQty + amount;
        await updateQuantity(productId, newQty);
        setUpdatingId(null);
    };

    const handleRemove = async (productId, name) => {
        setUpdatingId(productId);
        const success = await removeFromCart(productId);
        setUpdatingId(null);
        if (success) {
            setToastMessage(`Removed "${name}" from your cart.`);
        }
    };

    const handleCheckoutRedirect = () => {
        if (!user) {
            // Secure check: if guest, redirect to login with a redirect query to return back to checkout
            navigate('/login?redirect=checkout');
        } else {
            navigate('/checkout');
        }
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
                <Loader2 className="w-10 h-10 animate-spin text-violet-600" />
                <p className="text-sm text-slate-400 font-medium">Retrieving shopping cart details...</p>
            </div>
        );
    }

    return (
        <div className="font-sans min-h-screen py-10 bg-slate-50/20 text-left">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                
                {/* Title */}
                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">Shopping Cart</h1>

                {cartItems.length === 0 ? (
                    
                    /* Empty Cart View */
                    <div className="flex flex-col items-center justify-center py-20 px-4 bg-white border border-slate-100 rounded-3xl text-center shadow-sm">
                        <span className="flex h-20 w-20 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 mb-6">
                            <ShoppingBag className="w-10 h-10" />
                        </span>
                        <h3 className="text-xl font-bold text-slate-800">Your shopping cart is empty</h3>
                        <p className="text-slate-400 text-sm max-w-sm mt-1">Looks like you haven't added any luxury design pieces to your cart yet.</p>
                        <Link
                            to="/products"
                            className="mt-6 rounded-xl bg-violet-600 text-white px-6 py-3.5 text-sm font-semibold hover:bg-violet-700 transition-colors shadow-lg shadow-violet-200 active:scale-95"
                        >
                            Return to Store Catalogue
                        </Link>
                    </div>

                ) : (
                    
                    /* Cart Layout Grid */
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                        
                        {/* Left column: Cart Items list */}
                        <div className="lg:col-span-2 space-y-4">
                            {cartItems.map((item) => (
                                <div 
                                    key={item.productId}
                                    className="flex items-center gap-4 bg-white p-4 rounded-2xl border border-slate-100 shadow-sm relative"
                                >
                                    {/* Item Image */}
                                    <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl bg-slate-50 border border-slate-100">
                                        <img 
                                            src={item.image} 
                                            alt={item.name} 
                                            className="w-full h-full object-cover" 
                                        />
                                    </div>

                                    {/* Item Title and Price */}
                                    <div className="flex-grow min-w-0 pr-6 text-left">
                                        <Link 
                                            to={`/products/${item.productId}`}
                                            className="text-sm font-bold text-slate-800 hover:text-violet-600 transition-colors truncate block"
                                        >
                                            {item.name}
                                        </Link>
                                        <p className="text-base font-extrabold text-slate-900 mt-1">${item.price}</p>
                                    </div>

                                    {/* Quantity Selectors */}
                                    <div className="flex items-center gap-2">
                                        <div className="flex items-center rounded-xl border border-slate-200 p-0.5 bg-slate-50">
                                            <button
                                                onClick={() => handleQtyChange(item.productId, item.quantity, -1)}
                                                disabled={item.quantity <= 1 || updatingId === item.productId}
                                                className="h-7 w-7 flex items-center justify-center font-bold text-slate-500 rounded-lg hover:bg-white disabled:opacity-40 transition-colors"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="w-8 text-center text-xs font-bold text-slate-800">
                                                {item.quantity}
                                            </span>
                                            <button
                                                onClick={() => handleQtyChange(item.productId, item.quantity, 1)}
                                                disabled={updatingId === item.productId}
                                                className="h-7 w-7 flex items-center justify-center font-bold text-slate-500 rounded-lg hover:bg-white disabled:opacity-40 transition-colors"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>

                                        {/* Remove Button */}
                                        <button
                                            onClick={() => handleRemove(item.productId, item.name)}
                                            disabled={updatingId === item.productId}
                                            className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
                                            title="Delete item"
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </button>
                                    </div>

                                </div>
                            ))}
                        </div>

                        {/* Right column: Pricing Summary Card */}
                        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                            <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-50 pb-3">Order Summary</h3>
                            
                            {/* Summary Rows */}
                            <div className="space-y-3.5 text-sm text-slate-500">
                                <div className="flex justify-between">
                                    <span>Subtotal</span>
                                    <span className="font-semibold text-slate-800">${subtotal}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                    <span>Shipping</span>
                                    {shipping === 0 ? (
                                        <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">Free Shipping</span>
                                    ) : (
                                        <span className="font-semibold text-slate-800">${shipping}</span>
                                    )}
                                </div>
                                <div className="flex justify-between">
                                    <span>Est. Sales Tax (8%)</span>
                                    <span className="font-semibold text-slate-800">${tax}</span>
                                </div>
                                
                                {shipping > 0 && (
                                    <p className="text-[11px] text-amber-600 font-medium pt-1">
                                        💡 Add ${(150 - subtotal).toFixed(2)} more to qualify for Free Shipping!
                                    </p>
                                )}
                            </div>

                            {/* Total Row */}
                            <div className="border-t border-slate-100 pt-4 flex justify-between items-end">
                                <span className="text-sm font-bold text-slate-800">Order Total</span>
                                <span className="text-2xl font-extrabold text-slate-900 leading-none">${total}</span>
                            </div>

                            {/* Action Checkout button */}
                            <button
                                onClick={handleCheckoutRedirect}
                                className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 px-6 shadow-md shadow-violet-200 transition-all duration-300 active:scale-[0.98]"
                            >
                                Proceed to Checkout
                                <ArrowRight className="w-4 h-4" />
                            </button>

                            <Link 
                                to="/products" 
                                className="block text-center text-xs font-semibold text-violet-600 hover:text-violet-700 hover:underline"
                            >
                                Continue Shopping
                            </Link>

                        </div>

                    </div>

                )}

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

export default Cart;
