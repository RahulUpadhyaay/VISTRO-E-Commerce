import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { User, MapPin, ShoppingBag, Plus, Edit, Trash2, LayoutDashboard, Sparkles, Loader2, ClipboardList, Check, PlusCircle, Star } from 'lucide-react';
import Toast from '../components/Toast';

const Profile = () => {
    const { user, token, logout } = useAuth();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Determine active tab from URL query params
    const activeTab = searchParams.get('tab') || 'account';

    const formatDate = (dateStr) => {
        if (!dateStr) return 'N/A';
        const date = new Date(dateStr);
        return isNaN(date.getTime()) ? 'N/A' : date.toLocaleDateString();
    };

    // Core States
    const [addresses, setAddresses] = useState([]);
    const [orders, setOrders] = useState([]);
    const [allStoreOrders, setAllStoreOrders] = useState([]); // Admin only
    const [loadingData, setLoadingData] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);

    // Modal Form States (Addresses)
    const [addressModalOpen, setAddressModalOpen] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [street, setStreet] = useState('');
    const [city, setCity] = useState('');
    const [state, setState] = useState('');
    const [zipCode, setZipCode] = useState('');
    const [country, setCountry] = useState('');
    const [isDefault, setIsDefault] = useState(false);

    // Modal Form States (Admin: Add Product)
    const [productModalOpen, setProductModalOpen] = useState(false);
    const [pName, setPName] = useState('');
    const [pDescription, setPDescription] = useState('');
    const [pLongDesc, setPLongDesc] = useState('');
    const [pPrice, setPPrice] = useState('');
    const [pCategory, setPCategory] = useState('Electronics');
    const [pStock, setPStock] = useState('10');
    const [pImage, setPImage] = useState('');

    // Modal Form States (Ratings & Reviews)
    const [reviewModalOpen, setReviewModalOpen] = useState(false);
    const [reviewProductId, setReviewProductId] = useState('');
    const [reviewProductName, setReviewProductName] = useState('');
    const [reviewRating, setReviewRating] = useState(5);
    const [reviewComment, setReviewComment] = useState('');
    const [submittingReview, setSubmittingReview] = useState(false);
    const [hoveredRating, setHoveredRating] = useState(0);

    const openReviewModal = (productId, productName) => {
        setReviewProductId(productId);
        setReviewProductName(productName);
        setReviewRating(5);
        setReviewComment('');
        setReviewModalOpen(true);
    };

    const handleSubmitReview = async (e) => {
        e.preventDefault();
        if (!reviewComment.trim()) {
            setToastMessage('Please enter your review feedback comments.');
            return;
        }
        
        setSubmittingReview(true);
        try {
            const response = await fetch(`/api/products/${reviewProductId}/reviews`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({
                    rating: reviewRating,
                    comment: reviewComment
                })
            });
            
            if (response.ok) {
                setToastMessage('Thank you! Your rating & review has been published.');
                setReviewModalOpen(false);
                
                // Re-fetch customer orders to update the state if needed
                const fetchRes = await fetch('/api/orders/my-orders', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (fetchRes.ok) {
                    const data = await fetchRes.json();
                    setOrders(data);
                }
            } else {
                const errData = await response.json();
                setToastMessage(errData.msg || 'You have already reviewed this product.');
            }
        } catch (err) {
            console.error('Error submitting product review:', err);
            setToastMessage('Server error while submitting product feedback.');
        } finally {
            setSubmittingReview(false);
        }
    };

    const handleUpdateOrderStatus = async (orderId, newStatus) => {
        try {
            const response = await fetch(`/api/orders/${orderId}/status`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify({ status: newStatus })
            });
            
            if (response.ok) {
                setToastMessage(`Order status updated to "${newStatus}"!`);
                
                // Refresh order records
                const fetchRes = await fetch('/api/orders/my-orders', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (fetchRes.ok) {
                    const data = await fetchRes.json();
                    setOrders(data);
                }
                
                // Also refresh admin orders if admin
                if (user.isAdmin) {
                    const fetchAdminRes = await fetch('/api/orders/admin/all', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (fetchAdminRes.ok) {
                        const adminData = await fetchAdminRes.json();
                        setAllStoreOrders(adminData);
                    }
                }
            } else {
                setToastMessage('Failed to update order status.');
            }
        } catch (err) {
            console.error('Error updating order status:', err);
        }
    };

    // Secure Guard: if user is logged out, send them to login
    useEffect(() => {
        if (!user && !token) {
            navigate('/login?redirect=profile');
        }
    }, [user, token, navigate]);

    // Fetch related records based on active tab selection
    useEffect(() => {
        if (!token || !user) return;

        const fetchData = async () => {
            setLoadingData(true);
            try {
                if (activeTab === 'addresses') {
                    // Fetch saved addresses
                    const response = await fetch('/api/addresses', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setAddresses(data);
                    }
                } else if (activeTab === 'orders') {
                    // Fetch personal orders
                    const response = await fetch('/api/orders/my-orders', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setOrders(data);
                    }
                } else if (activeTab === 'admin-orders' && user.isAdmin) {
                    // Fetch all customer orders (Admin)
                    const response = await fetch('/api/orders/admin/all', {
                        headers: { 'Authorization': `Bearer ${token}` }
                    });
                    if (response.ok) {
                        const data = await response.json();
                        setAllStoreOrders(data);
                    }
                }
            } catch (err) {
                console.error('Error fetching dashboard records:', err);
            } finally {
                setLoadingData(false);
            }
        };

        fetchData();
    }, [activeTab, token, user]);

    // --- Address Book CRUD Handlers ---
    
    const openAddAddressModal = () => {
        setEditingAddress(null);
        setStreet('');
        setCity('');
        setState('');
        setZipCode('');
        setCountry('');
        setIsDefault(false);
        setAddressModalOpen(true);
    };

    const openEditAddressModal = (address) => {
        setEditingAddress(address);
        setStreet(address.street);
        setCity(address.city);
        setState(address.state);
        setZipCode(address.zipCode);
        setCountry(address.country);
        setIsDefault(address.isDefault);
        setAddressModalOpen(true);
    };

    const handleSaveAddress = async (e) => {
        e.preventDefault();
        
        if (!street || !city || !state || !zipCode || !country) {
            setToastMessage('Please enter all required address fields.');
            return;
        }

        const addressPayload = { street, city, state, zipCode, country, isDefault };

        try {
            let response;
            if (editingAddress) {
                // Update
                response = await fetch(`/api/addresses/${editingAddress._id}`, {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(addressPayload)
                });
            } else {
                // Create
                response = await fetch('/api/addresses', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': `Bearer ${token}`
                    },
                    body: JSON.stringify(addressPayload)
                });
            }

            if (response.ok) {
                setToastMessage(editingAddress ? 'Address updated successfully!' : 'Address added successfully!');
                setAddressModalOpen(false);
                
                // Re-fetch updated addresses
                const fetchRes = await fetch('/api/addresses', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                if (fetchRes.ok) {
                    const data = await fetchRes.json();
                    setAddresses(data);
                }
            } else {
                const errData = await response.json();
                setToastMessage(errData.msg || 'Failed to save address.');
            }
        } catch (err) {
            console.error('Error saving address:', err);
            setToastMessage('Server error during address persistence.');
        }
    };

    const handleDeleteAddress = async (id) => {
        if (!window.confirm('Are you sure you want to delete this address?')) return;

        try {
            const response = await fetch(`/api/addresses/${id}`, {
                method: 'DELETE',
                headers: { 'Authorization': `Bearer ${token}` }
            });

            if (response.ok) {
                setToastMessage('Address deleted successfully!');
                setAddresses(prev => prev.filter(addr => addr._id !== id));
            } else {
                setToastMessage('Failed to delete address.');
            }
        } catch (err) {
            console.error('Error deleting address:', err);
        }
    };

    // --- Admin Panel: Add Product Handler ---
    
    const handleAddProductSubmit = async (e) => {
        e.preventDefault();
        
        if (!pName || !pDescription || !pPrice || !pCategory) {
            setToastMessage('Please fill all mandatory fields (Name, Price, Category, Short Description).');
            return;
        }

        const priceNum = parseFloat(pPrice);
        if (isNaN(priceNum) || priceNum <= 0) {
            setToastMessage('Price must be a positive number.');
            return;
        }

        const productPayload = {
            name: pName,
            description: pDescription,
            longDescription: pLongDesc || pDescription,
            price: priceNum,
            category: pCategory,
            stock: parseInt(pStock) || 10,
            images: pImage.trim() ? [pImage.trim()] : []
        };

        try {
            const response = await fetch('/api/products', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(productPayload)
            });

            if (response.ok) {
                const newProd = await response.json();
                setToastMessage(`Product "${newProd.name}" added successfully to the catalog!`);
                setProductModalOpen(false);
                
                // Clear inputs
                setPName('');
                setPDescription('');
                setPLongDesc('');
                setPPrice('');
                setPStock('10');
                setPImage('');
            } else {
                const errData = await response.json();
                setToastMessage(errData.msg || 'Failed to add product.');
            }
        } catch (err) {
            console.error('Error creating product:', err);
            setToastMessage('Server error during product upload.');
        }
    };

    const handleTabChange = (tabName) => {
        setSearchParams({ tab: tabName });
    };

    const handleSignOut = () => {
        logout();
        navigate('/');
    };

    if (!user) return null;

    return (
        <div className="font-sans min-h-screen py-10 bg-slate-50/20 text-left">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                
                {/* Page Title Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-6 mb-8">
                    <div>
                        <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Customer Dashboard</h1>
                        <p className="text-slate-400 text-sm mt-0.5">Welcome back, <span className="text-violet-600 font-bold">{user.name}</span></p>
                    </div>
                    <button
                        onClick={handleSignOut}
                        className="rounded-xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50 text-slate-500 hover:text-rose-600 px-4 py-2 text-xs font-semibold transition-all self-start sm:self-center"
                    >
                        Sign Out Account
                    </button>
                </div>

                {/* Dashboard Layout Grid */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-8 items-start">
                    
                    {/* Navigation Sidebar */}
                    <div className="bg-white border border-slate-100 rounded-3xl p-4 shadow-sm space-y-1">
                        
                        <button
                            onClick={() => handleTabChange('account')}
                            className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                                activeTab === 'account' ? 'bg-violet-50 text-violet-700' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <User className="w-4 h-4" />
                            Account Details
                        </button>
                        
                        <button
                            onClick={() => handleTabChange('addresses')}
                            className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                                activeTab === 'addresses' ? 'bg-violet-50 text-violet-700' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <MapPin className="w-4 h-4" />
                            Saved Address Book
                        </button>
                        
                        <button
                            onClick={() => handleTabChange('orders')}
                            className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                                activeTab === 'orders' ? 'bg-violet-50 text-violet-700' : 'text-slate-500 hover:bg-slate-50'
                            }`}
                        >
                            <ShoppingBag className="w-4 h-4" />
                            ORDER HISTORY
                        </button>

                        {/* Exclusive Admin Navigation Rows */}
                        {user.isAdmin && (
                            <div className="pt-4 mt-4 border-t border-slate-100 space-y-1">
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 font-extrabold text-[10px] text-violet-700 uppercase tracking-widest mb-1 select-none">
                                    <Sparkles className="w-3 h-3" />
                                    Admin Suite
                                </span>
                                
                                <button
                                    onClick={() => handleTabChange('admin-products')}
                                    className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                                        activeTab === 'admin-products' ? 'bg-violet-50 text-violet-700' : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    <PlusCircle className="w-4 h-4" />
                                    Manage Products
                                </button>
                                
                                <button
                                    onClick={() => handleTabChange('admin-orders')}
                                    className={`flex items-center gap-2.5 w-full px-4 py-3 text-sm font-semibold rounded-xl transition-colors ${
                                        activeTab === 'admin-orders' ? 'bg-violet-50 text-violet-700' : 'text-slate-500 hover:bg-slate-50'
                                    }`}
                                >
                                    <ClipboardList className="w-4 h-4" />
                                    Customer Orders
                                </button>
                            </div>
                        )}

                    </div>

                    {/* Main Panel Content Card */}
                    <div className="md:col-span-3 bg-white border border-slate-100 rounded-3xl p-6 sm:p-8 shadow-sm min-h-[400px]">
                        
                        {/* A. ACCOUNT DETAILS TAB */}
                        {activeTab === 'account' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3">Account Information</h3>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm">
                                    <div className="space-y-1 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Account Holder</p>
                                        <p className="text-base font-bold text-slate-800">{user.name}</p>
                                    </div>
                                    <div className="space-y-1 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Email Address</p>
                                        <p className="text-base font-bold text-slate-800">{user.email}</p>
                                    </div>
                                    <div className="space-y-1 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Access Scope</p>
                                        <p className="text-sm font-semibold text-slate-800 flex items-center gap-1.5 pt-0.5">
                                            <span className={`inline-block w-2.5 h-2.5 rounded-full ${user.isAdmin ? 'bg-violet-600' : 'bg-emerald-500'}`}></span>
                                            {user.isAdmin ? 'Luxury Administrator' : 'Standard Guest Customer'}
                                        </p>
                                    </div>
                                    <div className="space-y-1 bg-slate-50/50 p-4 rounded-2xl border border-slate-100">
                                        <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Authentication Token Status</p>
                                        <p className="text-sm font-semibold text-slate-800 pt-0.5">Active Session (7 Days)</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* B. ADDRESS BOOK TAB */}
                        {activeTab === 'addresses' && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                                    <h3 className="text-lg font-extrabold text-slate-800">Saved Address Book</h3>
                                    <button
                                        onClick={openAddAddressModal}
                                        className="inline-flex items-center gap-1 bg-violet-600 hover:bg-violet-700 text-white font-semibold text-xs px-3.5 py-2 rounded-xl shadow-sm transition-all"
                                    >
                                        <Plus className="w-3.5 h-3.5" />
                                        Add New Address
                                    </button>
                                </div>

                                {loadingData ? (
                                    <div className="flex justify-center items-center py-12"><Loader2 className="w-8 h-8 animate-spin text-violet-600" /></div>
                                ) : addresses.length === 0 ? (
                                    <div className="text-center py-12 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                                        <MapPin className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-400 font-bold">No saved addresses</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Create your shipping addresses to speed up the checkout process.</p>
                                    </div>
                                ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        {addresses.map((addr) => (
                                            <div 
                                                key={addr._id}
                                                className={`p-4 rounded-2xl border relative flex flex-col justify-between ${
                                                    addr.isDefault 
                                                        ? 'border-violet-600 bg-violet-50/10 shadow-sm' 
                                                        : 'border-slate-100 bg-white hover:border-slate-200'
                                                }`}
                                            >
                                                <div>
                                                    <div className="flex items-center gap-2 mb-2">
                                                        <MapPin className="w-4 h-4 text-violet-500" />
                                                        {addr.isDefault && (
                                                            <span className="bg-violet-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-lg border border-violet-100 uppercase tracking-wider">Default</span>
                                                        )}
                                                    </div>
                                                    <p className="text-sm font-bold text-slate-800">{addr.street}</p>
                                                    <p className="text-xs text-slate-500 mt-1">{addr.city}, {addr.state} {addr.zipCode}</p>
                                                    <p className="text-xs text-slate-400">{addr.country}</p>
                                                </div>

                                                <div className="flex items-center gap-3 mt-4 pt-3 border-t border-slate-50 justify-end">
                                                    <button
                                                        onClick={() => openEditAddressModal(addr)}
                                                        className="text-xs font-semibold text-slate-500 hover:text-violet-600 flex items-center gap-1"
                                                    >
                                                        <Edit className="w-3.5 h-3.5" />
                                                        Edit
                                                    </button>
                                                    <button
                                                        onClick={() => handleDeleteAddress(addr._id)}
                                                        className="text-xs font-semibold text-slate-400 hover:text-rose-600 flex items-center gap-1"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* C. CUSTOMER ORDERS TAB */}
                        {activeTab === 'orders' && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3">ORDER HISTORY</h3>
                                
                                {loadingData ? (
                                    <div className="flex justify-center items-center py-12"><Loader2 className="w-8 h-8 animate-spin text-violet-600" /></div>
                                ) : !Array.isArray(orders) || orders.length === 0 ? (
                                    <div className="text-center py-12 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                                        <ShoppingBag className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-400 font-bold">No orders placed yet</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Explore our high-end inventory and checkout to place your first order!</p>
                                        <Link to="/products" className="inline-block mt-4 rounded-xl bg-violet-600 text-white px-4 py-2 text-xs font-bold shadow-sm">Shop Catalogue</Link>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {orders.map((ord) => (
                                            <div 
                                                key={ord._id}
                                                className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm space-y-4"
                                            >
                                                {/* Header info */}
                                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 pb-3 text-xs text-slate-500">
                                                    <div>
                                                        <span className="font-bold text-slate-700 uppercase">Order ID:</span>{' '}
                                                        <span className="font-mono">{ord._id}</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-700">Placed:</span>{' '}
                                                        {formatDate(ord.createdAt)}
                                                    </div>
                                                    <div className="flex items-center gap-2">
                                                        <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg font-extrabold text-[10px] uppercase ${
                                                            ord.status === 'Delivered' 
                                                                ? 'bg-emerald-50 border border-emerald-100 text-emerald-700' 
                                                                : 'bg-indigo-50 border border-indigo-100 text-indigo-700'
                                                        }`}>
                                                            {ord.status || 'Processing'}
                                                        </span>
                                                        {ord.status !== 'Delivered' && (
                                                            <button
                                                                onClick={() => handleUpdateOrderStatus(ord._id, 'Delivered')}
                                                                className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-black px-2.5 py-0.5 rounded-md transition-all cursor-pointer"
                                                            >
                                                                Mark Delivered (Demo)
                                                            </button>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Purchased Products */}
                                                <div className="space-y-4">
                                                    {(ord.items || []).map((item, idx) => (
                                                        <div key={idx} className="flex justify-between items-center py-2 border-b border-slate-50 last:border-b-0 text-xs">
                                                            <div className="flex items-center gap-3">
                                                                <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg border border-slate-100" />
                                                                <div>
                                                                    <p className="font-bold text-slate-800 line-clamp-1">{item.name}</p>
                                                                    <p className="text-[10px] text-slate-400">Qty: {item.quantity} | ${item.price} each</p>
                                                                    {ord.status === 'Delivered' && (
                                                                        <button
                                                                            onClick={() => openReviewModal(item.productId, item.name)}
                                                                            className="mt-1.5 bg-violet-50 hover:bg-violet-100 text-violet-700 text-[10px] font-bold px-2.5 py-1 rounded-md transition-all cursor-pointer flex items-center gap-1"
                                                                        >
                                                                            <Star className="w-3 h-3 fill-violet-700" />
                                                                            Rate & Review Product
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            </div>
                                                            <span className="font-extrabold text-slate-900">${item.price * item.quantity}</span>
                                                        </div>
                                                    ))}
                                                </div>

                                                {/* Pricing totals */}
                                                <div className="border-t border-slate-50 pt-3 flex justify-between items-end text-xs">
                                                    <div className="text-slate-400">
                                                        <p>Subtotal: ${ord.subtotal}</p>
                                                        <p>Tax (8%): ${ord.tax}</p>
                                                    </div>
                                                    <p className="text-sm font-extrabold text-slate-800">
                                                        Total Paid:{' '}
                                                        <span className="text-base text-slate-900 font-black">${ord.total}</span>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                        {/* D. ADMIN PANEL: MANAGE PRODUCTS TAB */}
                        {activeTab === 'admin-products' && user.isAdmin && (
                            <div className="space-y-6">
                                <div className="flex justify-between items-center border-b border-slate-50 pb-3">
                                    <h3 className="text-lg font-extrabold text-slate-800">Manage Catalogue Inventory</h3>
                                    <button
                                        onClick={() => setProductModalOpen(true)}
                                        className="inline-flex items-center gap-1.5 bg-violet-600 hover:bg-violet-700 text-white font-bold text-xs px-4 py-2 rounded-xl shadow-sm transition-all"
                                    >
                                        <Plus className="w-4 h-4" />
                                        Add New Product
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 leading-relaxed">
                                    As an administrator, you have permission to upload new product models directly to the online store database. Any items created here instantly update search listings and categories for everyone!
                                </p>
                                <div className="p-6 rounded-2xl bg-violet-50/15 border border-violet-100 flex items-center justify-between">
                                    <div className="text-left">
                                        <h4 className="font-extrabold text-sm text-slate-800">Catalog Actions</h4>
                                        <p className="text-xs text-slate-400 mt-0.5">Define metadata, upload thumbnails, set stock bounds, and configure pricing.</p>
                                    </div>
                                    <button 
                                        onClick={() => setProductModalOpen(true)}
                                        className="px-4 py-2 rounded-xl bg-violet-600 text-white text-xs font-bold hover:bg-violet-700 transition-colors"
                                    >
                                        Launch Product Form
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* E. ADMIN PANEL: ALL CUSTOMER ORDERS TAB */}
                        {activeTab === 'admin-orders' && user.isAdmin && (
                            <div className="space-y-6">
                                <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3">Storewide Customer Orders</h3>
                                
                                {loadingData ? (
                                    <div className="flex justify-center items-center py-12"><Loader2 className="w-8 h-8 animate-spin text-violet-600" /></div>
                                ) : allStoreOrders.length === 0 ? (
                                    <div className="text-center py-12 bg-slate-50/40 rounded-2xl border border-dashed border-slate-200">
                                        <ClipboardList className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                                        <p className="text-sm text-slate-400 font-bold">No customer checkout transactions found</p>
                                        <p className="text-xs text-slate-400 mt-0.5">Orders placed by customers will automatically compile here in real-time.</p>
                                    </div>
                                ) : (
                                    <div className="space-y-4">
                                        {allStoreOrders.map((ord) => (
                                            <div 
                                                key={ord._id}
                                                className="p-5 rounded-2xl border border-slate-100 bg-white shadow-sm space-y-4"
                                            >
                                                {/* Header and User data */}
                                                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-50 pb-3 text-xs text-slate-500">
                                                    <div>
                                                        <span className="font-bold text-slate-700 uppercase">Order:</span>{' '}
                                                        <span className="font-mono">{ord._id}</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-700">Customer:</span>{' '}
                                                        <span className="font-semibold text-slate-800">{ord.userName} ({ord.userEmail})</span>
                                                    </div>
                                                    <div>
                                                        <span className="font-bold text-slate-700">Date:</span>{' '}
                                                        {ord.createdAt ? new Date(ord.createdAt).toLocaleDateString() : 'N/A'}
                                                    </div>
                                                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-violet-600 text-white font-extrabold text-[9px] uppercase tracking-wider">
                                                        {ord.status || 'Processing'}
                                                    </span>
                                                </div>

                                                {/* Products details */}
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
                                                    
                                                    {/* Items list */}
                                                    <div className="space-y-2 border-r border-slate-50 pr-4">
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Purchased Products</p>
                                                        {(ord.items || []).map((item, idx) => (
                                                            <div key={idx} className="flex justify-between items-center text-xs">
                                                                <div className="flex items-center gap-2">
                                                                    <img src={item.image} alt={item.name} className="w-8 h-8 object-cover rounded-lg" />
                                                                    <span className="font-semibold text-slate-800 line-clamp-1 max-w-[150px]">{item.name} (x{item.quantity})</span>
                                                                </div>
                                                                <span className="font-bold text-slate-800">${item.price * item.quantity}</span>
                                                            </div>
                                                        ))}
                                                    </div>

                                                    {/* Address details */}
                                                    <div className="text-xs">
                                                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">Shipping Destination</p>
                                                        <p className="font-bold text-slate-700">{ord.shippingAddress?.street || 'N/A'}</p>
                                                        <p className="text-slate-500 mt-0.5">{ord.shippingAddress?.city || ''}, {ord.shippingAddress?.state || ''} {ord.shippingAddress?.zipCode || ''}</p>
                                                        <p className="text-slate-400">{ord.shippingAddress?.country || ''}</p>
                                                    </div>

                                                </div>

                                                {/* Footer and Price total */}
                                                <div className="border-t border-slate-50 pt-3 flex justify-between items-center text-xs">
                                                    <span className="text-slate-400">VAT (8%) & Standard shipping included</span>
                                                    <p className="text-sm font-extrabold text-slate-800">
                                                        Order Value:{' '}
                                                        <span className="text-base text-violet-700 font-extrabold">${ord.total}</span>
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}

                    </div>

                </div>

            </div>

            {/* Modal: Add/Edit Address Form Dialog */}
            {addressModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4">
                    <div className="w-full max-w-[500px] bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 animate-slide-in relative text-left">
                        <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3 mb-4">
                            {editingAddress ? 'Modify Address Record' : 'Create Shipping Address'}
                        </h3>
                        <form onSubmit={handleSaveAddress} className="space-y-4">
                            
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Street Address</label>
                                <input
                                    type="text"
                                    required
                                    value={street}
                                    onChange={(e) => setStreet(e.target.value)}
                                    placeholder="Enter street and house number"
                                    className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">City</label>
                                    <input
                                        type="text"
                                        required
                                        value={city}
                                        onChange={(e) => setCity(e.target.value)}
                                        placeholder="City"
                                        className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">State / Province</label>
                                    <input
                                        type="text"
                                        required
                                        value={state}
                                        onChange={(e) => setState(e.target.value)}
                                        placeholder="State"
                                        className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Zip / Postal Code</label>
                                    <input
                                        type="text"
                                        required
                                        value={zipCode}
                                        onChange={(e) => setZipCode(e.target.value)}
                                        placeholder="Zip Code"
                                        className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                    />
                                </div>
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Country</label>
                                    <input
                                        type="text"
                                        required
                                        value={country}
                                        onChange={(e) => setCountry(e.target.value)}
                                        placeholder="Country"
                                        className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center gap-2 py-2">
                                <input
                                    type="checkbox"
                                    id="isDefault"
                                    checked={isDefault}
                                    onChange={(e) => setIsDefault(e.target.checked)}
                                    className="rounded border-slate-300 text-violet-600 focus:ring-violet-500 w-4 h-4 cursor-pointer"
                                />
                                <label htmlFor="isDefault" className="text-xs font-bold text-slate-600 cursor-pointer">Set as primary shipping address</label>
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-slate-50 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setAddressModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all"
                                >
                                    Save Address
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Admin Add Product Dialog */}
            {productModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 overflow-y-auto">
                    <div className="w-full max-w-[550px] bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 animate-slide-in relative my-8 text-left">
                        <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3 mb-4">
                            Upload New Catalogue Item
                        </h3>
                        <form onSubmit={handleAddProductSubmit} className="space-y-4">
                            
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product Name *</label>
                                <input
                                    type="text"
                                    required
                                    value={pName}
                                    onChange={(e) => setPName(e.target.value)}
                                    placeholder="Enter item name"
                                    className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Category *</label>
                                    <select
                                        value={pCategory}
                                        onChange={(e) => setPCategory(e.target.value)}
                                        className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50 cursor-pointer"
                                    >
                                        <option value="Electronics">Electronics</option>
                                        <option value="Workspace">Workspace</option>
                                        <option value="Lifestyle">Lifestyle</option>
                                    </select>
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Price ($) *</label>
                                        <input
                                            type="number"
                                            required
                                            min="1"
                                            value={pPrice}
                                            onChange={(e) => setPPrice(e.target.value)}
                                            placeholder="299"
                                            className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                        />
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Stock Qty</label>
                                        <input
                                            type="number"
                                            min="0"
                                            value={pStock}
                                            onChange={(e) => setPStock(e.target.value)}
                                            placeholder="10"
                                            className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Product Thumbnail URL (Optional)</label>
                                <input
                                    type="url"
                                    value={pImage}
                                    onChange={(e) => setPImage(e.target.value)}
                                    placeholder="https://images.unsplash.com/photo-..."
                                    className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Short Tagline Description *</label>
                                <input
                                    type="text"
                                    required
                                    value={pDescription}
                                    onChange={(e) => setPDescription(e.target.value)}
                                    placeholder="Enter eye-catching short sentence..."
                                    className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Deep Long Description</label>
                                <textarea
                                    rows="3"
                                    value={pLongDesc}
                                    onChange={(e) => setPLongDesc(e.target.value)}
                                    placeholder="Enter full characteristics, materials used, specs..."
                                    className="w-full px-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                                />
                            </div>

                            <div className="flex items-center gap-3 pt-4 border-t border-slate-50 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setProductModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all"
                                >
                                    Close Form
                                </button>
                                <button
                                    type="submit"
                                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold transition-all flex items-center gap-1"
                                >
                                    <Check className="w-3.5 h-3.5" />
                                    Publish Product
                                </button>
                            </div>

                        </form>
                    </div>
                </div>
            )}

            {/* Modal: Write Product Rating & Review */}
            {reviewModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-fade-in">
                    <div className="w-full max-w-[500px] bg-white rounded-3xl p-6 shadow-2xl border border-slate-100 animate-slide-in relative text-left">
                        <h3 className="text-lg font-extrabold text-slate-800 border-b border-slate-50 pb-3 mb-4 flex items-center gap-2">
                            <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                            Write Product Review
                        </h3>
                        <p className="text-xs text-slate-400 mb-4 font-semibold uppercase tracking-wider">
                            For product: <span className="text-slate-700 font-extrabold normal-case">{reviewProductName}</span>
                        </p>
                        
                        <form onSubmit={handleSubmitReview} className="space-y-4">
                            {/* Star Selection */}
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">Your Star Rating</label>
                                <div className="flex items-center gap-1.5 py-1">
                                    {[1, 2, 3, 4, 5].map((star) => (
                                        <button
                                            key={star}
                                            type="button"
                                            onClick={() => setReviewRating(star)}
                                            onMouseEnter={() => setHoveredRating(star)}
                                            onMouseLeave={() => setHoveredRating(0)}
                                            className="focus:outline-none transition-transform hover:scale-110 cursor-pointer text-amber-400"
                                        >
                                            <Star 
                                                className={`w-8 h-8 ${
                                                    (hoveredRating || reviewRating) >= star 
                                                        ? 'fill-current' 
                                                        : 'text-slate-200'
                                                }`}
                                            />
                                        </button>
                                    ))}
                                    <span className="ml-3 text-sm font-bold text-slate-600">
                                        {reviewRating === 5 && 'Excellent (5/5)'}
                                        {reviewRating === 4 && 'Good (4/5)'}
                                        {reviewRating === 3 && 'Average (3/5)'}
                                        {reviewRating === 2 && 'Below Average (2/5)'}
                                        {reviewRating === 1 && 'Poor (1/5)'}
                                    </span>
                                </div>
                            </div>

                            {/* Comment */}
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Feedback & Comments *</label>
                                <textarea
                                    rows="4"
                                    required
                                    value={reviewComment}
                                    onChange={(e) => setReviewComment(e.target.value)}
                                    placeholder="Write your review here. What did you like or dislike? How was the quality?"
                                    className="w-full px-4 py-3 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50 text-slate-800 leading-relaxed placeholder-slate-400"
                                />
                            </div>

                            {/* Buttons */}
                            <div className="flex items-center gap-3 pt-4 border-t border-slate-50 justify-end">
                                <button
                                    type="button"
                                    onClick={() => setReviewModalOpen(false)}
                                    className="px-4 py-2 rounded-xl border border-slate-200 text-slate-500 hover:bg-slate-50 text-xs font-bold transition-all cursor-pointer"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    disabled={submittingReview}
                                    className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-700 disabled:bg-slate-200 disabled:text-slate-400 text-white text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                                >
                                    {submittingReview ? (
                                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                    ) : (
                                        <Check className="w-3.5 h-3.5" />
                                    )}
                                    Submit Review
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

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

export default Profile;
