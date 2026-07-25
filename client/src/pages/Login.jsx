import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, Loader2, ArrowRight, Sparkles } from 'lucide-react';
import Toast from '../components/Toast';

const Login = () => {
    const { login, error, clearError, user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    // Redirect path query parsing
    const redirect = searchParams.get('redirect') || '/';

    // States
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [loading, setLoading] = useState(false);
    const [toastMessage, setToastMessage] = useState(null);

    // If user is already logged in, redirect them
    useEffect(() => {
        if (user) {
            navigate(redirect);
        }
        return () => clearError(); // Clean up context errors on unmount
    }, [user, navigate, redirect, clearError]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!email || !password) {
            setToastMessage('Please enter both email and password.');
            return;
        }

        setLoading(true);
        const result = await login(email, password);
        setLoading(false);
        
        if (result.success) {
            setToastMessage('Successfully logged in! Redirecting...');
        } else {
            setToastMessage(result.msg || 'Login failed. Please check credentials.');
        }
    };

    // Quick Seed login helper to facilitate user testing
    const fillTestCredentials = (testEmail, testPass) => {
        setEmail(testEmail);
        setPassword(testPass);
        setToastMessage(`Filled test credentials for: ${testEmail}`);
    };

    return (
        <div className="font-sans min-h-[85vh] flex flex-col justify-center items-center py-12 px-4 bg-slate-50/30">
            <div className="w-full max-w-[440px] bg-white border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-lg relative">
                
                {/* Header */}
                <div className="text-center space-y-2 mb-8">
                    <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Welcome Back</h2>
                    <p className="text-slate-400 text-xs">Sign in to access your dashboard, saved addresses, and persistent cart.</p>
                </div>

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Email Input */}
                    <div className="space-y-1 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                        <div className="relative flex items-center">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email address"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <Mail className="absolute left-3 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1 text-left">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                            <a href="#" className="text-[11px] font-semibold text-violet-600 hover:text-violet-700 hover:underline">Forgot password?</a>
                        </div>
                        <div className="relative flex items-center">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter secure password"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 mt-6 rounded-xl bg-violet-600 hover:bg-violet-700 text-white font-bold py-3 px-6 shadow-md shadow-violet-200 transition-all duration-300 active:scale-[0.98] disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none"
                    >
                        {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                            <span>Access Account</span>
                        )}
                        <ArrowRight className="w-4 h-4" />
                    </button>

                </form>

                {/* Context Error display */}
                {error && (
                    <div className="mt-4 p-3 rounded-xl border border-rose-100 bg-rose-50 text-xs font-semibold text-rose-700 text-center animate-slide-in">
                        {error}
                    </div>
                )}

                {/* Redirect Signup prompt */}
                <p className="text-center text-xs text-slate-400 mt-6">
                    Don't have an account?{' '}
                    <Link 
                        to={`/register?redirect=${encodeURIComponent(redirect)}`}
                        className="font-bold text-violet-600 hover:text-violet-700 hover:underline"
                    >
                        Sign Up Here
                    </Link>
                </p>

                {/* Developer Fast Testing Box (Wow Feature!) */}
                <div className="mt-8 pt-6 border-t border-slate-100 text-left">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-lg bg-indigo-50 text-indigo-700 text-[10px] font-bold uppercase tracking-wider mb-3">
                        <Sparkles className="w-3 h-3" />
                        Test Credentials Seed
                    </span>
                    <p className="text-[11px] text-slate-400 mb-3 leading-relaxed">Click any button below to instantly populate seeded mock accounts for verification.</p>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                        <button 
                            onClick={() => fillTestCredentials('customer@gravity.com', 'CustomerPass123!')}
                            className="px-2.5 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 hover:bg-slate-100 font-semibold text-[10px] text-center"
                        >
                            Julian (Customer)
                        </button>
                        <button 
                            onClick={() => fillTestCredentials('admin@gravity.com', 'AdminPass123!')}
                            className="px-2.5 py-1.5 rounded-lg bg-violet-50 border border-violet-100 text-violet-700 hover:bg-violet-100 font-semibold text-[10px] text-center"
                        >
                            Luxe Admin (Admin)
                        </button>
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

export default Login;
