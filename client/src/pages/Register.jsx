import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, Mail, User, Loader2, ArrowRight, ShieldCheck } from 'lucide-react';
import Toast from '../components/Toast';

const Register = () => {
    const { register, error, clearError, user } = useAuth();
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    
    // Redirect path parsing
    const redirect = searchParams.get('redirect') || '/';

    // States
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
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
        
        // Front-end Validations
        if (!name || !email || !password || !confirmPassword) {
            setToastMessage('Please enter all required fields.');
            return;
        }

        if (password !== confirmPassword) {
            setToastMessage('Passwords do not match.');
            return;
        }

        // Strength checks matching backend
        if (password.length < 6) {
            setToastMessage('Password must be at least 6 characters long.');
            return;
        }

        const hasNumber = /\d/.test(password);
        if (!hasNumber) {
            setToastMessage('Password must contain at least one number.');
            return;
        }

        setLoading(true);
        const result = await register(name, email, password);
        setLoading(false);
        
        if (result.success) {
            setToastMessage('Successfully registered! Logging you in...');
        } else {
            setToastMessage(result.msg || 'Registration failed.');
        }
    };

    return (
        <div className="font-sans min-h-[90vh] flex flex-col justify-center items-center py-12 px-4 bg-slate-50/30">
            <div className="w-full max-w-[440px] bg-white border border-slate-100 p-6 sm:p-8 rounded-3xl shadow-lg relative">
                
                {/* Header */}
                <div className="text-center space-y-2 mb-8">
                    <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight">Create Account</h2>
                    <p className="text-slate-400 text-xs">Register to curate your address book, save cart contents, and place orders.</p>
                </div>

                {/* Main Form */}
                <form onSubmit={handleSubmit} className="space-y-4">
                    
                    {/* Name Input */}
                    <div className="space-y-1 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Full Name</label>
                        <div className="relative flex items-center">
                            <input
                                type="text"
                                required
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your full name"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <User className="absolute left-3 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* Email Input */}
                    <div className="space-y-1 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Email Address</label>
                        <div className="relative flex items-center">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter email address"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <Mail className="absolute left-3 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* Password Input */}
                    <div className="space-y-1 text-left">
                        <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Password</label>
                            <span className="text-[10px] font-semibold text-slate-400">Min. 6 chars + 1 number</span>
                        </div>
                        <div className="relative flex items-center">
                            <input
                                type="password"
                                required
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Create secure password"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <Lock className="absolute left-3 w-4 h-4 text-slate-400" />
                        </div>
                    </div>

                    {/* Confirm Password Input */}
                    <div className="space-y-1 text-left">
                        <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Confirm Password</label>
                        <div className="relative flex items-center">
                            <input
                                type="password"
                                required
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                placeholder="Re-enter secure password"
                                className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-violet-500/20 bg-slate-50/50"
                            />
                            <ShieldCheck className="absolute left-3 w-4 h-4 text-slate-400" />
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
                            <span>Create Account</span>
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

                {/* Redirect login prompt */}
                <p className="text-center text-xs text-slate-400 mt-6">
                    Already have an account?{' '}
                    <Link 
                        to={`/login?redirect=${encodeURIComponent(redirect)}`}
                        className="font-bold text-violet-600 hover:text-violet-700 hover:underline"
                    >
                        Login Here
                    </Link>
                </p>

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

export default Register;
