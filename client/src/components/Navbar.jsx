import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { 
    ShoppingBag, Search, User, Menu, X, ChevronDown, 
    LayoutDashboard, LogOut, Shirt, Sparkles, Home, 
    Baby, Heart, Car, Smartphone, Laptop, Dumbbell, Grid, LaptopIcon 
} from 'lucide-react';

const categories = [
    { name: "All Products", path: "/products", icon: Grid, color: "text-slate-500 bg-slate-50 hover:bg-slate-100 hover:text-slate-800" },
    { name: "Electronics", path: "/products?category=Electronics", icon: Laptop, color: "text-indigo-500 bg-indigo-50/50 hover:bg-indigo-50 hover:text-indigo-700" },
    { name: "Workspace", path: "/products?category=Workspace", icon: Home, color: "text-emerald-500 bg-emerald-50/50 hover:bg-emerald-50 hover:text-emerald-700" },
    { name: "Lifestyle", path: "/products?category=Lifestyle", icon: Heart, color: "text-rose-500 bg-rose-50/50 hover:bg-rose-50 hover:text-rose-700" },
    { name: "Men's Fashion", path: "/products?category=Men's Fashion", icon: Shirt, color: "text-blue-500 bg-blue-50/50 hover:bg-blue-50 hover:text-blue-700" },
    { name: "Women's Fashion", path: "/products?category=Women's Fashion", icon: Sparkles, color: "text-pink-500 bg-pink-50/50 hover:bg-pink-50 hover:text-pink-700" },
    { name: "Home & Kitchen", path: "/products?category=Home & Kitchen", icon: Home, color: "text-green-500 bg-green-50/50 hover:bg-green-50 hover:text-green-700" },
    { name: "Mobile Accessories", path: "/products?category=Mobile Accessories", icon: Smartphone, color: "text-orange-500 bg-orange-50/50 hover:bg-orange-50 hover:text-orange-700" }
];

const Navbar = () => {
    const { user, logout } = useAuth();
    const { cartCount } = useCart();
    const navigate = useNavigate();

    const [searchQuery, setSearchQuery] = useState('');
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchQuery.trim()) {
            navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`);
            setSearchQuery('');
            setMobileMenuOpen(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
        setProfileDropdownOpen(false);
        setMobileMenuOpen(false);
    };

    return (
        <nav className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white shadow-sm">
            {/* 1. Top Utility Ribbon */}
            <div className="bg-slate-50 border-b border-slate-200 py-1.5 hidden md:block">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex justify-between items-center text-[11px] font-medium text-slate-500">
                    <div className="flex gap-4 items-center">
                        <span>FREE Delivery on all orders</span>
                        <span className="text-slate-300">|</span>
                        <span>7 Days Easy Returns & Exchanges</span>
                        <span className="text-slate-300">|</span>
                        <span>Best Price Guarantee</span>
                    </div>
                    <div className="flex gap-4 items-center">
                        <a href="#" className="hover:text-violet-600 transition-colors">Our Blog</a>
                        <span className="text-slate-300">|</span>
                        <a href="#" className="hover:text-violet-600 transition-colors">Help Center</a>
                        <span className="text-slate-300">|</span>
                        <a href="#" className="hover:text-violet-600 transition-colors">Sell on Vistro</a>
                    </div>
                </div>
            </div>

            {/* 2. Main Navigation Bar */}
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-20 items-center justify-between gap-4">
                    
                    {/* VISTRO Brand Logo */}
                    <div className="flex-shrink-0">
                        <Link to="/" className="flex items-center gap-2 font-sans font-bold text-2xl tracking-tight text-slate-900">
                            {/* Modern vector logo icon representing double-V brand signature */}
                            <svg className="w-9 h-9 text-violet-600 filter drop-shadow-sm" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 5L12 20L20 5" />
                                <path d="M8 5L12 13L16 5" className="text-violet-400" strokeWidth="2.5" opacity="0.8" />
                            </svg>
                            <span className="tracking-widest font-black uppercase text-slate-800">
                                VI<span className="text-violet-600 font-extrabold">STRO</span>
                            </span>
                        </Link>
                    </div>

                    {/* Snapdeal-inspired Search Bar */}
                    <form onSubmit={handleSearchSubmit} className="hidden sm:flex relative flex-grow max-w-xl items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50 hover:border-slate-300 transition-colors">
                        <input
                            type="text"
                            placeholder="Search for Brands, Products & Categories..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-4 pr-12 py-2.5 text-sm bg-transparent text-slate-800 placeholder-slate-400 focus:outline-none"
                        />
                        <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white px-5 py-2.5 flex items-center justify-center transition-colors absolute right-0 top-0 bottom-0">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    {/* Action Items */}
                    <div className="flex items-center gap-3">
                        
                        {/* Download App Button (Styled Red block as in screenshot) */}
                        <a href="#" className="hidden lg:flex items-center gap-1.5 px-4 py-2 rounded-lg bg-violet-600 hover:bg-violet-700 text-white text-xs font-bold uppercase tracking-wider transition-all duration-300 active:scale-95 shadow-md shadow-violet-500/10">
                            Download App
                        </a>

                        {/* Cart Button */}
                        <Link to="/cart" className="relative flex items-center gap-2 p-2.5 text-slate-700 hover:text-violet-600 hover:bg-slate-50 rounded-xl transition-all">
                            <ShoppingBag className="w-5 h-5" />
                            <span className="hidden md:inline text-sm font-semibold">My Cart</span>
                            {cartCount > 0 && (
                                <span className="absolute -top-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-violet-600 text-[10px] font-bold text-white shadow-md shadow-violet-200">
                                    {cartCount}
                                </span>
                            )}
                        </Link>

                        {/* Account Menu (Desktop) */}
                        <div className="hidden md:block relative">
                            {user ? (
                                <div className="relative">
                                    <button 
                                        onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                                        className="flex items-center gap-2 px-3 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all border border-transparent hover:border-slate-100"
                                    >
                                        <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-700 font-bold text-xs uppercase">
                                            {user.name.charAt(0)}
                                        </div>
                                        <span className="truncate max-w-[80px]">{user.name.split(' ')[0]}</span>
                                        <ChevronDown className="w-4 h-4 text-slate-400" />
                                    </button>

                                    {/* Dropdown Menu */}
                                    {profileDropdownOpen && (
                                        <>
                                            <div className="fixed inset-0 z-30" onClick={() => setProfileDropdownOpen(false)}></div>
                                            <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-100 bg-white p-2 shadow-xl z-40 animate-slide-in origin-top-right">
                                                <div className="px-3 py-2 border-b border-slate-50 mb-1">
                                                    <p className="text-xs text-slate-400">Welcome back,</p>
                                                    <p className="text-sm font-bold text-slate-800 truncate">{user.name}</p>
                                                </div>
                                                <Link 
                                                    to="/profile" 
                                                    onClick={() => setProfileDropdownOpen(false)}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-slate-600 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                                                >
                                                    <User className="w-4 h-4" />
                                                    My Account
                                                </Link>
                                                {user.isAdmin && (
                                                    <Link 
                                                        to="/profile?tab=admin-products" 
                                                        onClick={() => setProfileDropdownOpen(false)}
                                                        className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-slate-600 hover:text-violet-600 hover:bg-violet-50 transition-colors"
                                                    >
                                                        <LayoutDashboard className="w-4 h-4" />
                                                        Admin Suite
                                                    </Link>
                                                )}
                                                <button 
                                                    onClick={handleLogout}
                                                    className="flex items-center gap-2 w-full px-3 py-2 text-sm rounded-lg text-rose-600 hover:bg-rose-50 transition-colors mt-1 font-semibold"
                                                >
                                                    <LogOut className="w-4 h-4" />
                                                    Sign Out
                                                </button>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ) : (
                                <Link 
                                    to="/login" 
                                    className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-200 text-sm font-bold text-slate-700 hover:bg-slate-50 transition-colors"
                                >
                                    <User className="w-4.5 h-4.5 text-slate-500" />
                                    Login
                                </Link>
                            )}
                        </div>

                        {/* Hamburger Button (Mobile) */}
                        <button 
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            className="p-2.5 rounded-xl text-slate-700 hover:text-violet-600 md:hidden hover:bg-slate-50 transition-colors"
                        >
                            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
                        </button>
                    </div>

                </div>
            </div>

            {/* 3. Horizontal Categories Ribbon (Below main Navbar) */}
            <div className="bg-white border-t border-slate-100 py-2.5 shadow-sm overflow-x-auto scrollbar-none">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 flex gap-3 md:gap-6 justify-start md:justify-center items-center whitespace-nowrap min-w-max">
                    {categories.map((category) => {
                        const Icon = category.icon;
                        return (
                            <Link 
                                key={category.name} 
                                to={category.path}
                                className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-all duration-300 ${category.color}`}
                            >
                                <Icon className="w-3.5 h-3.5" />
                                <span>{category.name}</span>
                            </Link>
                        );
                    })}
                </div>
            </div>

            {/* Mobile Drawer Overlay */}
            {mobileMenuOpen && (
                <div className="md:hidden border-t border-slate-100 bg-white py-4 px-4 shadow-inner space-y-4 animate-slide-in">
                    {/* Mobile Search */}
                    <form onSubmit={handleSearchSubmit} className="relative w-full flex items-center border border-slate-200 rounded-lg overflow-hidden bg-slate-50">
                        <input
                            type="text"
                            placeholder="Search products..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-4 pr-12 py-2.5 text-sm bg-transparent focus:outline-none"
                        />
                        <button type="submit" className="bg-violet-600 hover:bg-violet-700 text-white px-4 py-2.5 flex items-center justify-center transition-colors absolute right-0">
                            <Search className="w-4 h-4" />
                        </button>
                    </form>

                    {/* Navigation */}
                    <div className="flex flex-col gap-3 font-semibold text-slate-700 px-1">
                        <Link to="/" onClick={() => setMobileMenuOpen(false)} className="hover:text-violet-600 py-2 border-b border-slate-100">Home</Link>
                        <Link to="/products" onClick={() => setMobileMenuOpen(false)} className="hover:text-violet-600 py-2 border-b border-slate-100">Shop Catalog</Link>
                        
                        {user ? (
                            <>
                                <Link to="/profile" onClick={() => setMobileMenuOpen(false)} className="hover:text-violet-600 py-2 border-b border-slate-100">My Dashboard</Link>
                                {user.isAdmin && (
                                    <Link to="/profile?tab=admin-products" onClick={() => setMobileMenuOpen(false)} className="text-violet-600 hover:text-violet-700 py-2 border-b border-slate-100">Admin suite</Link>
                                )}
                                <button 
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 py-2 text-rose-600 font-bold text-left"
                                >
                                    <LogOut className="w-4.5 h-4.5" />
                                    Sign Out
                                </button>
                            </>
                        ) : (
                            <Link 
                                to="/login" 
                                onClick={() => setMobileMenuOpen(false)}
                                className="flex items-center justify-center gap-2 w-full mt-2 py-3 rounded-lg bg-violet-600 text-white font-bold text-center shadow-lg shadow-violet-500/10"
                            >
                                <User className="w-4.5 h-4.5" />
                                Sign In
                            </Link>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;
