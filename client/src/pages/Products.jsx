import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, ArrowUpDown, RefreshCw } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import Toast from '../components/Toast';

const CATEGORIES = ['All', 'Electronics', 'Workspace', 'Lifestyle', "Men's Fashion", "Women's Fashion", "Home & Kitchen", "Mobile Accessories"];

const Products = () => {
    const [searchParams, setSearchParams] = useSearchParams();
    
    // Read URL state
    const categoryFilter = searchParams.get('category') || 'All';
    const searchQueryParam = searchParams.get('search') || '';
    
    // Component States
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [sortBy, setSortBy] = useState('newest');
    const [toastMessage, setToastMessage] = useState(null);
    const [localSearch, setLocalSearch] = useState(searchQueryParam);

    // Sync local search input with URL param changes
    useEffect(() => {
        setLocalSearch(searchQueryParam);
    }, [searchQueryParam]);

    // Fetch filtered products from backend API
    useEffect(() => {
        const fetchFilteredProducts = async () => {
            setLoading(true);
            try {
                const queryParams = new URLSearchParams();
                if (categoryFilter !== 'All') queryParams.append('category', categoryFilter);
                if (searchQueryParam) queryParams.append('search', searchQueryParam);
                if (sortBy) queryParams.append('sortBy', sortBy);
                
                const url = `/api/products?${queryParams.toString()}`;
                const response = await fetch(url);
                
                if (response.ok) {
                    const data = await response.json();
                    setProducts(data);
                } else {
                    console.error('Failed to load products');
                }
            } catch (err) {
                console.error('Error fetching filtered products:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchFilteredProducts();
    }, [categoryFilter, searchQueryParam, sortBy]);

    // Update URL when category pill is selected
    const handleCategorySelect = (category) => {
        const newParams = new URLSearchParams(searchParams);
        if (category === 'All') {
            newParams.delete('category');
        } else {
            newParams.set('category', category);
        }
        setSearchParams(newParams);
    };

    // Update URL search query on form submit
    const handleSearchSubmit = (e) => {
        e.preventDefault();
        const newParams = new URLSearchParams(searchParams);
        if (localSearch.trim()) {
            newParams.set('search', localSearch.trim());
        } else {
            newParams.delete('search');
        }
        setSearchParams(newParams);
    };

    const handleClearFilters = () => {
        setSearchParams(new URLSearchParams());
        setLocalSearch('');
        setSortBy('newest');
    };

    const showToast = (msg) => {
        setToastMessage(msg);
    };

    return (
        <div className="font-sans min-h-screen py-10 bg-slate-50/30">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                
                {/* Page Title */}
                <div className="text-left space-y-1 mb-8">
                    <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight">Product Catalogue</h1>
                    <p className="text-slate-400 text-sm">Browse our curated range of technical workspace designs and acoustic solutions.</p>
                </div>

                {/* Filter and Controls Header */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-100 shadow-sm mb-8">
                    
                    {/* Category Pill select */}
                    <div className="flex flex-wrap gap-2 items-center">
                        <SlidersHorizontal className="w-4 h-4 text-slate-400 mr-1.5 hidden lg:block" />
                        {CATEGORIES.map(cat => (
                            <button
                                key={cat}
                                onClick={() => handleCategorySelect(cat)}
                                className={`px-4 py-1.5 text-xs font-bold rounded-xl transition-all ${
                                    categoryFilter === cat 
                                        ? 'bg-violet-600 text-white shadow-md shadow-violet-200' 
                                        : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-700'
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>

                    {/* Search and Sort Section */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        
                        {/* Search Input inline */}
                        <form onSubmit={handleSearchSubmit} className="relative flex items-center flex-grow">
                            <input
                                type="text"
                                placeholder="Search catalogue..."
                                value={localSearch}
                                onChange={(e) => setLocalSearch(e.target.value)}
                                className="w-full pl-9 pr-4 py-2 rounded-xl text-xs border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <Search className="absolute left-3 w-3.5 h-3.5 text-slate-400" />
                        </form>

                        {/* Sort Selector dropdown */}
                        <div className="relative flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-600 focus-within:ring-2 focus-within:ring-violet-500/20">
                            <ArrowUpDown className="w-3.5 h-3.5 text-slate-400" />
                            <select
                                value={sortBy}
                                onChange={(e) => setSortBy(e.target.value)}
                                className="bg-transparent font-semibold border-none focus:outline-none cursor-pointer pr-4"
                            >
                                <option value="newest">Newest Releases</option>
                                <option value="priceAsc">Price: Low to High</option>
                                <option value="priceDesc">Price: High to Low</option>
                                <option value="ratingDesc">Highly Rated</option>
                            </select>
                        </div>

                    </div>
                </div>

                {/* Main Catalogue Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[...Array(4)].map((_, i) => (
                            <div key={i} className="aspect-[4/5] rounded-2xl border border-slate-100 p-4 space-y-4">
                                <div className="aspect-[4/3] rounded-xl shimmer"></div>
                                <div className="h-4 w-2/3 rounded shimmer"></div>
                                <div className="h-3 w-full rounded shimmer"></div>
                                <div className="h-6 w-1/3 rounded shimmer pt-2"></div>
                            </div>
                        ))}
                    </div>
                ) : products.length === 0 ? (
                    
                    /* Empty Catalogue View */
                    <div className="flex flex-col items-center justify-center py-16 px-4 bg-white border border-slate-100 rounded-3xl text-center shadow-sm">
                        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-slate-50 text-slate-400 mb-4">
                            <Search className="w-8 h-8" />
                        </span>
                        <h3 className="text-lg font-bold text-slate-800">No products match search criteria</h3>
                        <p className="text-slate-400 text-sm max-w-sm mt-1">Try relaxing your search terms or select another category filter to explore inventory.</p>
                        <button
                            onClick={handleClearFilters}
                            className="flex items-center gap-1.5 mt-6 rounded-xl bg-slate-900 text-white px-5 py-2.5 text-xs font-semibold hover:bg-slate-800 transition-colors shadow-lg active:scale-95"
                        >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Reset All Filters
                        </button>
                    </div>

                ) : (
                    
                    /* Active Catalogue List */
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {products.map(product => (
                            <ProductCard 
                                key={product._id} 
                                product={product} 
                                onAddSuccess={showToast} 
                            />
                        ))}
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

export default Products;
