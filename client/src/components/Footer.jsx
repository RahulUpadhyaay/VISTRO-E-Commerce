import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingBag, ArrowRight, ArrowUp } from 'lucide-react';

const Footer = () => {
    const [subscribed, setSubscribed] = useState(false);
    const [email, setEmail] = useState('');

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (email.trim()) {
            setSubscribed(true);
            setEmail('');
            setTimeout(() => setSubscribed(false), 5000);
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    return (
        <footer className="bg-slate-900 text-slate-400 font-sans mt-auto">
            
            {/* Top Newsletter / CTA Panel */}
            <div className="border-b border-slate-800 bg-slate-950/30">
                <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6">
                        <div className="max-w-md">
                            <h3 className="text-white text-lg font-bold">Stay in the loop</h3>
                            <p className="text-slate-400 mt-1 text-sm">Join our newsletter to receive updates, exclusive luxury designs, and early product releases.</p>
                        </div>
                        <form onSubmit={handleSubscribe} className="flex w-full max-w-md gap-2">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                className="w-full rounded-xl bg-slate-800/50 border border-slate-700 px-4 py-2.5 text-sm text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-violet-500"
                            />
                            <button
                                type="submit"
                                className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 transition-colors"
                            >
                                {subscribed ? 'Subscribed!' : 'Subscribe'}
                                <ArrowRight className="w-4 h-4" />
                            </button>
                        </form>
                    </div>
                </div>
            </div>

            {/* Main Footer Links */}
            <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
                <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 md:grid-cols-4">
                    
                    {/* Brand Detail */}
                    <div className="space-y-4">
                        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-white">
                            <svg className="w-6 h-6 text-violet-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                <path d="M4 5L12 20L20 5" />
                                <path d="M8 5L12 13L16 5" strokeWidth="2.5" opacity="0.8" />
                            </svg>
                            <span className="tracking-widest uppercase font-black">VI<span className="text-violet-500 font-extrabold">STRO</span></span>
                        </Link>
                        <p className="text-sm leading-relaxed text-slate-400">
                            Premium marketplace featuring curated fashion, electronics, workspace items, and lifestyle essentials. Designed to elevate your shopping experience.
                        </p>
                    </div>

                    {/* Shop Columns */}
                    <div>
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Shop Categories</h4>
                        <ul className="space-y-3 text-sm">
                            <li><Link to="/products?category=Electronics" className="hover:text-white transition-colors">Electronics</Link></li>
                            <li><Link to="/products?category=Workspace" className="hover:text-white transition-colors">Workspace</Link></li>
                            <li><Link to="/products?category=Lifestyle" className="hover:text-white transition-colors">Lifestyle</Link></li>
                            <li><Link to="/products" className="hover:text-white transition-colors">View All Products</Link></li>
                        </ul>
                    </div>

                    {/* Customer Support */}
                    <div>
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Customer Support</h4>
                        <ul className="space-y-3 text-sm">
                            <li><Link to="#" className="hover:text-white transition-colors">Shipping & Returns</Link></li>
                            <li><Link to="#" className="hover:text-white transition-colors">Frequently Asked Questions</Link></li>
                            <li><Link to="#" className="hover:text-white transition-colors">Product Care & Support</Link></li>
                            <li><Link to="#" className="hover:text-white transition-colors">Contact Our Helpdesk</Link></li>
                        </ul>
                    </div>

                    {/* Contact & Location */}
                    <div className="space-y-3 text-sm">
                        <h4 className="text-white font-bold text-sm uppercase tracking-wider mb-4">Vistro Headquarters</h4>
                        <p>180 Ocean Drive, Suite 400</p>
                        <p>Miami Beach, FL 33139</p>
                        <p className="text-white font-semibold pt-1">support@vistro.com</p>
                        <p className="text-white font-semibold">(305) 555-8940</p>
                    </div>

                </div>

                {/* Bottom Bar */}
                <div className="border-t border-slate-800 mt-16 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4">
                    <p className="text-xs text-slate-500">
                        &copy; {new Date().getFullYear()} Vistro. All rights reserved. Made by Antigravity Dev.
                    </p>
                    
                    {/* Socials & Top Scroll */}
                    <div className="flex items-center gap-6">
                        <div className="flex gap-4">
                            <a href="#" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors" aria-label="Facebook">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M22 12c0-5.52-4.48-10-10-10S2 6.48 2 12c0 4.84 3.44 8.87 8 9.8V15H8v-3h2V9.5C10 7.57 11.57 6 13.5 6H16v3h-2c-.55 0-1 .45-1 1v2h3v3h-3v6.95c4.56-.93 8-4.96 8-9.8z" />
                                </svg>
                            </a>
                            <a href="#" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors" aria-label="Twitter">
                                <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
                                </svg>
                            </a>
                            <a href="#" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-colors" aria-label="Instagram">
                                <svg className="w-4 h-4 stroke-current fill-none" viewBox="0 0 24 24" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                </svg>
                            </a>
                        </div>
                        
                        <button
                            onClick={scrollToTop}
                            className="p-2.5 rounded-lg bg-slate-800 hover:bg-slate-700 hover:text-white text-slate-400 transition-colors flex items-center justify-center gap-1 text-xs"
                            title="Scroll to top"
                        >
                            <ArrowUp className="w-3.5 h-3.5" />
                        </button>
                    </div>
                </div>
            </div>

        </footer>
    );
};

export default Footer;
