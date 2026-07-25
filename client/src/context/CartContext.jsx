import React, { createContext, useState, useEffect, useContext } from 'react';
import { useAuth } from './AuthContext';

const CartContext = createContext(null);

export const CartProvider = ({ children }) => {
    const { token } = useAuth();
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(true);

    // Load cart on startup or when auth session status changes
    useEffect(() => {
        const loadCart = async () => {
            setLoading(true);
            
            if (token) {
                // User is authenticated
                try {
                    // Check if there is a guest cart in localStorage that needs merging
                    const guestCartRaw = localStorage.getItem('gravity_guest_cart');
                    const guestCart = guestCartRaw ? JSON.parse(guestCartRaw) : [];
                    
                    if (guestCart.length > 0) {
                        console.log('Merging guest cart with server cart...');
                        await fetch('/api/cart/merge', {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Authorization': `Bearer ${token}`
                            },
                            body: JSON.stringify({ guestCartItems: guestCart })
                        });
                        localStorage.removeItem('gravity_guest_cart');
                    }
                    
                    // Fetch cart from backend
                    const response = await fetch('/api/cart', {
                        headers: {
                            'Authorization': `Bearer ${token}`
                        }
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        setCartItems(data.items || []);
                    }
                } catch (err) {
                    console.error('Failed to load user cart:', err);
                }
            } else {
                // Guest mode
                const guestCartRaw = localStorage.getItem('gravity_guest_cart');
                setCartItems(guestCartRaw ? JSON.parse(guestCartRaw) : []);
            }
            setLoading(false);
        };
        
        loadCart();
    }, [token]);

    // Save Guest Cart changes to LocalStorage
    useEffect(() => {
        if (!token) {
            localStorage.setItem('gravity_guest_cart', JSON.stringify(cartItems));
        }
    }, [cartItems, token]);

    // Recalculate invoice details
    const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
    const subtotal = cartItems.reduce((acc, item) => acc + (item.price * item.quantity), 0);
    const tax = Math.round(subtotal * 0.08 * 100) / 100; // 8% tax
    const shipping = subtotal === 0 ? 0 : (subtotal > 150 ? 0 : 15); // Free shipping over $150
    const total = Math.round((subtotal + tax + shipping) * 100) / 100;

    // Add item to cart
    const addToCart = async (product, quantity = 1) => {
        const qty = parseInt(quantity) || 1;
        const productId = product._id || product.productId;
        const name = product.name;
        const price = product.price;
        const image = product.images ? product.images[0] : product.image;
        
        if (token) {
            // DB Sync Mode
            try {
                const response = await fetch('/api/cart/add', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId, name, price, image, quantity: qty })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setCartItems(data.items || []);
                    return true;
                }
            } catch (err) {
                console.error('API addToCart failure:', err);
            }
            return false;
        } else {
            // In-Memory Guest Mode
            setCartItems(prevItems => {
                const index = prevItems.findIndex(item => item.productId === productId);
                if (index > -1) {
                    const updated = [...prevItems];
                    updated[index].quantity += qty;
                    return updated;
                } else {
                    return [...prevItems, { productId, name, price, image, quantity: qty }];
                }
            });
            return true;
        }
    };

    // Update quantity
    const updateQuantity = async (productId, quantity) => {
        const qty = parseInt(quantity);
        
        if (token) {
            try {
                const response = await fetch('/api/cart/update', {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify({ productId, quantity: qty })
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setCartItems(data.items || []);
                    return true;
                }
            } catch (err) {
                console.error('API updateQuantity failure:', err);
            }
            return false;
        } else {
            // Guest Mode
            setCartItems(prevItems => {
                if (qty <= 0) {
                    return prevItems.filter(item => item.productId !== productId);
                } else {
                    return prevItems.map(item => 
                        item.productId === productId ? { ...item, quantity: qty } : item
                    );
                }
            });
            return true;
        }
    };

    // Remove from cart
    const removeFromCart = async (productId) => {
        if (token) {
            try {
                const response = await fetch(`/api/cart/remove/${productId}`, {
                    method: 'DELETE',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    setCartItems(data.items || []);
                    return true;
                }
            } catch (err) {
                console.error('API removeFromCart failure:', err);
            }
            return false;
        } else {
            // Guest Mode
            setCartItems(prevItems => prevItems.filter(item => item.productId !== productId));
            return true;
        }
    };

    // Clear cart entirely (e.g. after checkout completion)
    const clearCart = async () => {
        setCartItems([]);
        if (!token) {
            localStorage.removeItem('gravity_guest_cart');
        }
    };

    return (
        <CartContext.Provider value={{
            cartItems,
            cartCount,
            subtotal,
            tax,
            shipping,
            total,
            loading,
            addToCart,
            updateQuantity,
            removeFromCart,
            clearCart
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error('useCart must be used within a CartProvider');
    }
    return context;
};
