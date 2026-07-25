import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { CheckCircle, MapPin, Plus, Loader2, ArrowLeft, ShieldCheck, ChevronRight } from 'lucide-react';
import Toast from '../components/Toast';

const Checkout = () => {
    const { user, token } = useAuth();
    const { cartItems, subtotal, tax, shipping, total, clearCart } = useCart();
    const navigate = useNavigate();

    // States
    const [addresses, setAddresses] = useState([]);
    const [selectedAddress, setSelectedAddress] = useState(null);
    const [loadingAddresses, setLoadingAddresses] = useState(false);
    const [placingOrder, setPlacingOrder] = useState(false);
    const [orderSuccess, setOrderSuccess] = useState(null);
    const [toastMessage, setToastMessage] = useState(null);

    // Inline Address Add Form States
    const [showNewAddressForm, setShowNewAddressForm] = useState(false);
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [country, setCountry] = useState('');

    // Secure auth and empty cart guards
    useEffect(() => {
        if (!user && !token) {
            navigate('/login?redirect=checkout');
        } else if (cartItems.length === 0 && !orderSuccess) {
            navigate('/cart');
        }
    }, [user, token, cartItems, orderSuccess, navigate]);

    // Fetch saved addresses
    useEffect(() => {
        if (!token) return;

        const fetchAddresses = async () => {
            setLoadingAddresses(true);
            try {
                const response = await fetch('/api/addresses', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (response.ok) {
                    const data = await response.json();
                    setAddresses(data);
                    
                    // Set default selected address
                    const defaultAddress = data.find(addr => addr.isDefault);
                    if (defaultAddress) {
                        setSelectedAddress(defaultAddress);
                    } else if (data.length > 0) {
                        setSelectedAddress(data[0]);
                    }
                }
            } catch (err) {
                console.error('Failed to load checkout addresses:', err);
            } finally {
                setLoadingAddresses(false);
            }
        };

        fetchAddresses();
    }, [token]);

    // Inline Address Add Submit
    const handleAddAddressInline = async (e) => {
        e.preventDefault();
        
        if (!street || !city || !state || !zipCode || !country) {
            setToastMessage('Please enter all required address fields.');
            return;
        }

        const addressPayload = { street, city, state, zipCode, country, isDefault: addresses.length === 0 };

        try {
            const response = await fetch('/api/addresses', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(addressPayload)
            });

            if (response.ok) {
                const newAddress = await response.json();
                setToastMessage('New address saved successfully!');
                
                // Add to list and set as selected
                setAddresses(prev => [...prev, newAddress]);
                setSelectedAddress(newAddress);
                
                // Reset form inputs
                setStreet('');
                setCity('');
                setState('');
                setZipCode('');
                setCountry('');
                setShowNewAddressForm(false);
            } else {
                setToastMessage('Failed to save shipping address.');
            }
        } catch (err) {
            console.error('Inline address creation error:', err);
        }
    };

    // Place Order checkout confirmation
    const handlePlaceOrder = async () => {
        if (!selectedAddress) {
            setToastMessage('Please select or add a shipping address.');
            return;
        }

        setPlacingOrder(true);
        try {
            const orderPayload = {
                items: cartItems.map(item => ({
                    productId: item.productId,
                    name: item.name,
                    price: item.price,
                    quantity: item.quantity,
                    image: item.image
                })),
                shippingAddress: {
                    street: selectedAddress.street,
                    city: selectedAddress.city,
                    state: selectedAddress.state,
                    zipCode: selectedAddress.zipCode,
                    country: selectedAddress.country
                },
                subtotal,
                tax,
                total
            };

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(orderPayload)
            });

            if (response.ok) {
                const data = await response.json();
                setOrderSuccess(data);
                clearCart(); // Empty shopping cart
            } else {
                const errData = await response.json();
                setToastMessage(errData.msg || 'Checkout transaction failed.');
            }
        } catch (err) {
            console.error('Checkout API error:', err);
            setToastMessage('Server error during checkout.');
        } finally {
            setPlacingOrder(false);
        }
    };

    // Render Success Panel
    if (orderSuccess) {
        return (
            <div className="font-sans min-h-[85vh] flex flex-col justify-center items-center py-16 px-4 bg-slate-50/20 text-center">
                <div className="w-full max-w-[500px] bg-white border border-slate-100 p-8 rounded-3xl shadow-xl space-y-6">
                    <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 mx-auto">
                        <CheckCircle className="w-10 h-10" />
                    </span>
                    <div className="space-y-2">
                        <h2 className="text-2xl font-black text-slate-800 tracking-tight">Order Confirmed!</h2>
                        <p className="text-slate-400 text-xs px-4">Thank you for your purchase at Gravity Luxe! Your premium design shipment has been recorded successfully.</p>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-left space-y-2.5">
                        <div className="flex justify-between">
                            <span className="font-bold text-slate-500">Order ID:</span>
                            <span className="font-mono text-slate-700 font-semibold">{orderSuccess._id}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-bold text-slate-500">Invoice Total:</span>
                            <span className="font-bold text-slate-800">${orderSuccess.total}</span>
                        </div>
                        <div className="flex justify-between">
                            <span className="font-bold text-slate-500">Ship To:</span>
                            <span className="text-slate-700 font-semibold text-right max-w-[200px] truncate">{orderSuccess.shippingAddress.street}, {orderSuccess.shippingAddress.city}</span>
                        </div>
                        <div className="flex justify-between border-t border-slate-200/50 pt-2.5">
                            <span className="font-bold text-slate-500">Est. Delivery:</span>
                            <span className="text-violet-600 font-bold">3 - 5 Business Days</span>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3 pt-2">
                        <Link 
                            to="/profile?tab=orders" 
                            className="flex-grow rounded-xl border border-slate-200 hover:bg-slate-50 py-3 text-xs font-bold text-slate-600 text-center transition-colors"
                        >
                            View Order History
                        </Link>
                        <Link 
                            to="/products" 
                            className="flex-grow rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 text-xs text-center shadow-md shadow-violet-200 transition-colors"
                        >
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="font-sans min-h-screen py-10 bg-slate-50/20 text-left">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                
                {/* Back to Cart link */}
                <Link to="/cart" className="inline-flex items-center gap-1 text-sm font-semibold text-slate-500 hover:text-violet-600 mb-8 transition-colors">
                    <ArrowLeft className="w-4 h-4" />
                    Back to Shopping Cart
                </Link>

                <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-8">Checkout Verification</h1>

                {/* Checkout Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
                    
                    {/* Left Column: Address Selection & Inline Creator */}
                    <div className="lg:col-span-2 space-y-6">
                        
                        {/* Address Selector Box */}
                        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                            <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-50 pb-3">1. Shipping Destination</h3>
                            
                            {loadingAddresses ? (
                                <div className="flex justify-center items-center py-6"><Loader2 className="w-6 h-6 animate-spin text-violet-600" /></div>
                            ) : addresses.length === 0 ? (
                                <p className="text-xs text-slate-400">No saved addresses found. Please add a shipping destination below.</p>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                    {addresses.map((addr) => (
                                        <div
                                            key={addr._id}
                                            onClick={() => setSelectedAddress(addr)}
                                            className={`p-4 rounded-2xl border cursor-pointer relative flex flex-col justify-between transition-all ${
                                                selectedAddress?._id === addr._id
                                                    ? 'border-violet-600 bg-violet-50/10 shadow-sm'
                                                    : 'border-slate-100 bg-white hover:border-slate-200'
                                            }`}
                                        >
                                            <div>
                                                <div className="flex items-center gap-2 mb-2">
                                                    <MapPin className="w-4 h-4 text-violet-500" />
                                                    {selectedAddress?._id === addr._id && (
                                                        <span className="bg-violet-600 text-white text-[8px] font-extrabold px-1.5 py-0.5 rounded border border-violet-100 uppercase tracking-widest">Ship Here</span>
                                                    )}
                                                </div>
                                                <p className="text-xs font-bold text-slate-800">{addr.street}</p>
                                                <p className="text-[10px] text-slate-500 mt-1">{addr.city}, {addr.state} {addr.zipCode}</p>
                                                <p className="text-[10px] text-slate-400">{addr.country}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}

                            {/* Add Address trigger */}
                            {!showNewAddressForm && (
                                <button
                                    onClick={() => setShowNewAddressForm(true)}
                                    className="flex items-center gap-1.5 border border-dashed border-slate-200 hover:border-slate-400 text-slate-500 hover:text-slate-700 w-full py-3.5 rounded-2xl text-xs font-semibold justify-center transition-all bg-slate-50/20"
                                >
                                    <Plus className="w-4 h-4" />
                                    Add New Address
                                </button>
                            )}

                            {/* Inline Address Creation Form */}
                            {showNewAddressForm && (
                                <form onSubmit={handleAddAddressInline} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3.5 animate-slide-in">
                                    <h4 className="text-xs font-bold text-slate-700 border-b border-slate-200 pb-2">Add New Destination</h4>
                                    
                                    <div className="space-y-1">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Street Address</label>
                                        <input
                                            type="text"
                                            required
                                            value={street}
                                            onChange={(e) => setStreet(e.target.value)}
                                            placeholder="Enter street and house number"
                                            className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-white"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">City</label>
                                            <input
                                                type="text"
                                                required
                                                value={city}
                                                onChange={(e) => setCity(e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">State</label>
                                            <input
                                                type="text"
                                                required
                                                value={state}
                                                onChange={(e) => setState(e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Zip Code</label>
                                            <input
                                                type="text"
                                                required
                                                value={zipCode}
                                                onChange={(e) => setZipCode(e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-white"
                                            />
                                        </div>
                                        <div className="space-y-1">
                                            <label className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Country</label>
                                            <input
                                                type="text"
                                                required
                                                value={country}
                                                onChange={(e) => setCountry(e.target.value)}
                                                className="w-full px-3 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-white"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex gap-2 justify-end pt-2">
                                        <button
                                            type="button"
                                            onClick={() => setShowNewAddressForm(false)}
                                            className="px-3.5 py-1.5 border border-slate-200 text-slate-400 hover:text-slate-600 rounded-lg text-[10px] font-bold transition-all"
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            className="px-4 py-1.5 bg-violet-600 text-white rounded-lg text-[10px] font-bold hover:bg-violet-700 transition-colors"
                                        >
                                            Save address
                                        </button>
                                    </div>
                                </form>
                            )}

                        </div>

                        {/* Review Items Card */}
                        <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-4">
                            <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-50 pb-3">2. Review Ordered Products</h3>
                            
                            <div className="space-y-3">
                                {cartItems.map((item, idx) => (
                                    <div key={idx} className="flex justify-between items-center text-xs">
                                        <div className="flex items-center gap-3">
                                            <img src={item.image} alt={item.name} className="w-10 h-10 object-cover rounded-lg border border-slate-100" />
                                            <div>
                                                <p className="font-bold text-slate-800 line-clamp-1 max-w-[200px] sm:max-w-md">{item.name}</p>
                                                <p className="text-[10px] text-slate-400">Quantity: {item.quantity}</p>
                                            </div>
                                        </div>
                                        <span className="font-extrabold text-slate-900">${item.price * item.quantity}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                    </div>

                    {/* Right Column: Order Confirmation Billing Summary */}
                    <div className="bg-white border border-slate-100 rounded-3xl p-6 shadow-sm space-y-6">
                        <h3 className="text-base font-extrabold text-slate-800 border-b border-slate-50 pb-3">Checkout Summary</h3>
                        
                        {/* Selected Address detail inline */}
                        <div className="space-y-1 pb-4 border-b border-slate-100">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Selected Delivery Destination</span>
                            {selectedAddress ? (
                                <div className="text-xs pt-1.5">
                                    <p className="font-bold text-slate-800">{selectedAddress.street}</p>
                                    <p className="text-slate-500">{selectedAddress.city}, {selectedAddress.state}</p>
                                </div>
                            ) : (
                                <p className="text-xs text-rose-600 font-semibold pt-1">⚠️ Please select a shipping address!</p>
                            )}
                        </div>

                        {/* Invoice totals */}
                        <div className="space-y-3 text-sm text-slate-500 border-b border-slate-100 pb-4">
                            <div className="flex justify-between">
                                <span>Subtotal</span>
                                <span className="font-semibold text-slate-800">${subtotal}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Est. Shipping</span>
                                <span className="font-semibold text-slate-800">{shipping === 0 ? 'Free!' : `$${shipping}`}</span>
                            </div>
                            <div className="flex justify-between">
                                <span>Est. Sales Tax (8%)</span>
                                <span className="font-semibold text-slate-800">${tax}</span>
                            </div>
                        </div>

                        {/* Grand Total */}
                        <div className="flex justify-between items-end">
                            <span className="text-sm font-bold text-slate-800">Grand Total</span>
                            <span className="text-2xl font-extrabold text-slate-900 leading-none">${total}</span>
                        </div>

                        {/* Confirmation button action */}
                        <button
                            onClick={handlePlaceOrder}
                            disabled={placingOrder || !selectedAddress}
                            className="w-full flex items-center justify-center gap-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-3.5 px-6 shadow-md shadow-violet-200 transition-all duration-300 active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                        >
                            {placingOrder ? (
                                <Loader2 className="w-5 h-5 animate-spin" />
                            ) : (
                                <ShieldCheck className="w-5 h-5" />
                            )}
                            Confirm & Place Order
                        </button>

                        <div className="flex items-center gap-1 text-[10px] text-slate-400 justify-center">
                            <span>Secured checkout under 256-bit encryption</span>
                        </div>

                    </div>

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

export default Checkout;
