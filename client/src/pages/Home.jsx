import React, { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Zap, ShieldCheck, Award, Sparkles } from 'lucide-react';
import ProductCard from '../components/ProductCard';
import Toast from '../components/Toast';

const slides = [
    {
        title: "Vistro Fashion Fest",
        subtitle: "Polos & Tees",
        offer: "UNDER ₹399",
        image: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=1000&auto=format&fit=crop&q=80",
        ctaText: "Shop Now",
        link: "/products?category=Men's Fashion",
        badge: "Fashion Fest",
        priceLabel: "$12"
    },
    {
        title: "Premium Acoustic Gear",
        subtitle: "Studio Over-Ear Audio",
        offer: "UP TO 40% OFF",
        image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=1000&auto=format&fit=crop&q=80",
        ctaText: "Explore Audio",
        link: "/products?category=Electronics",
        badge: "New Release",
        priceLabel: "$299"
    },
    {
        title: "Workspace Elegance",
        subtitle: "Mechanical Keyboards",
        offer: "EXCLUSIVE OFFERS",
        image: "https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=1000&auto=format&fit=crop&q=80",
        ctaText: "View Products",
        link: "/products?category=Workspace",
        badge: "Smart Work",
        priceLabel: "$189"
    }
];

const Home = () => {
    const [featuredProducts, setFeaturedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [toastMessage, setToastMessage] = useState(null);
    const [currentSlide, setCurrentSlide] = useState(0);
    const slideTimerRef = useRef(null);

    // Fetch featured products (first 3) from backend
    useEffect(() => {
        const fetchFeatured = async () => {
            try {
                const response = await fetch('/api/products');
                if (response.ok) {
                    const data = await response.json();
                    // Take first 3 products
                    setFeaturedProducts(data.slice(0, 3));
                }
            } catch (err) {
                console.error('Error fetching featured products:', err);
            } finally {
                setLoading(false);
            }
        };

        fetchFeatured();
    }, []);

    // Automatic slide transitions
    const startSlideShow = () => {
        stopSlideShow();
        slideTimerRef.current = setInterval(() => {
            setCurrentSlide(prev => (prev + 1) % slides.length);
        }, 5000);
    };

    const stopSlideShow = () => {
        if (slideTimerRef.current) {
            clearInterval(slideTimerRef.current);
        }
    };

    useEffect(() => {
        startSlideShow();
        return () => stopSlideShow();
    }, []);

    const nextSlide = () => {
        stopSlideShow();
        setCurrentSlide(prev => (prev + 1) % slides.length);
        startSlideShow();
    };

    const prevSlide = () => {
        stopSlideShow();
        setCurrentSlide(prev => (prev - 1 + slides.length) % slides.length);
        startSlideShow();
    };

    const selectSlide = (index) => {
        stopSlideShow();
        setCurrentSlide(index);
        startSlideShow();
    };

    const showToast = (msg) => {
        setToastMessage(msg);
    };

    return (
        <div className="font-sans min-h-screen flex flex-col bg-slate-50/50">
            
            {/* 1. Hero Carousel Banner Slider */}
            <header className="relative w-full h-[400px] md:h-[480px] bg-slate-900 overflow-hidden select-none">
                
                {/* Background Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/40 to-transparent z-10"></div>
                
                {/* Image Background for active slide */}
                <div className="absolute inset-0 transition-all duration-700 ease-in-out transform">
                    <img 
                        src={slides[currentSlide].image} 
                        alt={slides[currentSlide].title}
                        className="w-full h-full object-cover opacity-60 scale-105 duration-1000 transition-all" 
                    />
                </div>

                <div className="mx-auto max-w-7xl h-full px-4 sm:px-6 lg:px-8 relative z-20 flex items-center">
                    <div className="max-w-xl text-left space-y-5 animate-slide-in">
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-600/20 text-violet-400 text-xs font-bold uppercase tracking-wider">
                            <Sparkles className="w-3.5 h-3.5" />
                            {slides[currentSlide].badge}
                        </span>
                        <div className="space-y-2">
                            <h2 className="text-lg md:text-xl font-bold text-violet-400 uppercase tracking-widest">
                                {slides[currentSlide].subtitle}
                            </h2>
                            <h1 className="text-3xl sm:text-4xl md:text-5xl font-black tracking-tight text-white leading-tight">
                                {slides[currentSlide].title}
                            </h1>
                            <p className="text-2xl sm:text-3xl font-extrabold text-violet-400 tracking-wider">
                                {slides[currentSlide].offer}
                            </p>
                        </div>
                        <div className="flex items-center gap-4 pt-2">
                            <Link 
                                to={slides[currentSlide].link}
                                className="flex items-center gap-2 rounded-lg bg-violet-600 hover:bg-violet-700 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-violet-500/20 transition-all duration-300 active:scale-95"
                            >
                                {slides[currentSlide].ctaText}
                                <ArrowRight className="w-4 h-4" />
                            </Link>
                            <span className="text-lg font-bold text-slate-300">
                                Starting at <span className="text-white text-2xl font-black">{slides[currentSlide].priceLabel}</span>
                            </span>
                        </div>
                    </div>
                </div>

                {/* Left/Right Slider Controls */}
                <button 
                    onClick={prevSlide}
                    className="absolute left-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white transition-all cursor-pointer"
                    aria-label="Previous Slide"
                >
                    <ChevronLeft className="w-6 h-6" />
                </button>
                <button 
                    onClick={nextSlide}
                    className="absolute right-4 top-1/2 -translate-y-1/2 z-30 p-2.5 rounded-full bg-black/40 hover:bg-black/60 text-white transition-all cursor-pointer"
                    aria-label="Next Slide"
                >
                    <ChevronRight className="w-6 h-6" />
                </button>

                {/* Indicator Dots */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 flex gap-2.5">
                    {slides.map((_, index) => (
                        <button
                            key={index}
                            onClick={() => selectSlide(index)}
                            className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${currentSlide === index ? 'w-8 bg-violet-600' : 'w-2.5 bg-white/50'}`}
                            aria-label={`Go to slide ${index + 1}`}
                        />
                    ))}
                </div>
            </header>

            {/* 2. Value Propositions Bar (Snapdeal Black Bar layout) */}
            <section className="bg-slate-950 py-6 border-b border-slate-900">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="flex items-center gap-4 bg-white p-4.5 rounded-xl shadow-sm text-left transition-transform duration-300 hover:-translate-y-0.5">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                                <Zap className="w-5.5 h-5.5" />
                            </span>
                            <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">FREE Delivery</h4>
                                <p className="text-xs text-slate-400 mt-0.5">On all orders without minimum cap</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-4.5 rounded-xl shadow-sm text-left transition-transform duration-300 hover:-translate-y-0.5">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                                <ShieldCheck className="w-5.5 h-5.5" />
                            </span>
                            <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">7 Days Returns</h4>
                                <p className="text-xs text-slate-400 mt-0.5">Hassle-free instant refund policy</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-4 bg-white p-4.5 rounded-xl shadow-sm text-left transition-transform duration-300 hover:-translate-y-0.5">
                            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-violet-50 text-violet-600">
                                <Award className="w-5.5 h-5.5" />
                            </span>
                            <div>
                                <h4 className="font-extrabold text-slate-800 text-sm">Great Quality</h4>
                                <p className="text-xs text-slate-400 mt-0.5">Sourced from top certified makers</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* 3. Category Promo Banner Grid */}
            <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
                <div className="text-center max-w-xl mx-auto space-y-2 mb-10">
                    <h2 className="text-3xl font-black tracking-tight text-slate-800">Shop by Special Category</h2>
                    <p className="text-slate-400 text-sm">Explore specialized layouts designed with structural harmony and premium utility in mind.</p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                    
                    {/* Category 1 */}
                    <Link 
                        to="/products?category=Electronics"
                        className="group relative flex aspect-[16/10] items-end overflow-hidden rounded-2xl bg-slate-900 border border-slate-100 p-6 shadow-md shadow-slate-100/50"
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&auto=format&fit=crop&q=60" 
                            alt="Electronics Category"
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-70 transition-transform duration-500 group-hover:scale-105" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                        <div className="relative text-left z-10">
                            <h3 className="text-lg font-extrabold text-white">Smart Electronics</h3>
                            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">Shop Catalog <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" /></p>
                        </div>
                    </Link>

                    {/* Category 2 */}
                    <Link 
                        to="/products?category=Workspace"
                        className="group relative flex aspect-[16/10] items-end overflow-hidden rounded-2xl bg-slate-900 border border-slate-100 p-6 shadow-md shadow-slate-100/50"
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=600&auto=format&fit=crop&q=60" 
                            alt="Workspace Category"
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-70 transition-transform duration-500 group-hover:scale-105" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                        <div className="relative text-left z-10">
                            <h3 className="text-lg font-extrabold text-white">Workspace Design</h3>
                            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">Shop Catalog <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" /></p>
                        </div>
                    </Link>

                    {/* Category 3 */}
                    <Link 
                        to="/products?category=Lifestyle"
                        className="group relative flex aspect-[16/10] items-end overflow-hidden rounded-2xl bg-slate-900 border border-slate-100 p-6 shadow-md shadow-slate-100/50"
                    >
                        <img 
                            src="https://images.unsplash.com/photo-1627123424574-724758594e93?w=600&auto=format&fit=crop&q=60" 
                            alt="Lifestyle Category"
                            className="absolute inset-0 h-full w-full object-cover object-center opacity-70 transition-transform duration-500 group-hover:scale-105" 
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                        <div className="relative text-left z-10">
                            <h3 className="text-lg font-extrabold text-white">Modern Lifestyle</h3>
                            <p className="text-xs text-slate-300 mt-1 flex items-center gap-1">Shop Catalog <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" /></p>
                        </div>
                    </Link>

                </div>
            </section>

            {/* 4. Featured Products Showcase */}
            <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 border-t border-slate-100">
                <div className="flex flex-col sm:flex-row items-start sm:items-end justify-between gap-4 mb-10 text-left">
                    <div>
                        <h2 className="text-3xl font-black tracking-tight text-slate-800">Featured Releases</h2>
                        <p className="text-slate-400 text-sm mt-1">Discover our top trending releases crafted with structural fidelity.</p>
                    </div>
                    <Link 
                        to="/products"
                        className="flex items-center gap-1.5 text-sm font-bold text-violet-600 hover:text-violet-700 hover:underline transition-all"
                    >
                        View Full Inventory
                        <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>

                {loading ? (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {[...Array(3)].map((_, i) => (
                            <div key={i} className="aspect-[4/5] rounded-2xl border border-slate-100 p-4 space-y-4">
                                <div className="aspect-[4/3] rounded-xl shimmer"></div>
                                <div className="h-4 w-2/3 rounded shimmer"></div>
                                <div className="h-3 w-full rounded shimmer"></div>
                                <div className="h-6 w-1/3 rounded shimmer pt-2"></div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                        {featuredProducts.map(product => (
                            <ProductCard 
                                key={product._id} 
                                product={product} 
                                onAddSuccess={showToast} 
                            />
                        ))}
                    </div>
                )}
            </section>

            {/* Dynamic Toast Message */}
            {toastMessage && (
                <Toast 
                    message={toastMessage} 
                    onClose={() => setToastMessage(null)} 
                />
            )}

        </div>
    );
};

export default Home;
