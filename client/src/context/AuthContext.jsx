import React, { createContext, useState, useEffect, useContext } from 'react';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('gravity_token'));
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Fetch user profile on mount or token changes
    useEffect(() => {
        const loadUser = async () => {
            if (!token) {
                setLoading(false);
                return;
            }

            try {
                const response = await fetch('/api/auth/me', {
                    method: 'GET',
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });

                const data = await response.json();

                if (response.ok) {
                    setUser(data);
                } else {
                    // Token is invalid/expired
                    logout();
                }
            } catch (err) {
                console.error('Error hydrating user session:', err);
                logout();
            } finally {
                setLoading(false);
            }
        };

        loadUser();
    }, [token]);

    // Handle User Login
    const login = async (email, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('gravity_token', data.token);
                setToken(data.token);
                setUser(data.user);
                setLoading(false);
                return { success: true };
            } else {
                setError(data.msg || 'Login failed.');
                setLoading(false);
                return { success: false, msg: data.msg || 'Login failed.' };
            }
        } catch (err) {
            console.error('Login error:', err);
            setError('Connection failed. Please check if server is running.');
            setLoading(false);
            return { success: false, msg: 'Connection failed. Please check if server is running.' };
        }
    };

    // Handle User Registration
    const register = async (name, email, password) => {
        setLoading(true);
        setError(null);
        try {
            const response = await fetch('/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (response.ok) {
                localStorage.setItem('gravity_token', data.token);
                setToken(data.token);
                setUser(data.user);
                setLoading(false);
                return { success: true };
            } else {
                setError(data.msg || 'Registration failed.');
                setLoading(false);
                return { success: false, msg: data.msg || 'Registration failed.' };
            }
        } catch (err) {
            console.error('Registration error:', err);
            setError('Connection failed. Please check if server is running.');
            setLoading(false);
            return { success: false, msg: 'Connection failed. Please check if server is running.' };
        }
    };

    // Handle User Logout
    const logout = () => {
        localStorage.removeItem('gravity_token');
        setToken(null);
        setUser(null);
        setError(null);
    };

    const clearError = () => {
        setError(null);
    };

    return (
        <AuthContext.Provider value={{
            user,
            token,
            loading,
            error,
            login,
            register,
            logout,
            clearError
        }}>
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
