import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { login as apiLogin, register as apiRegister, getMe } from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    // Restore session on mount
    useEffect(() => {
        const token = localStorage.getItem('css_token');
        const stored = localStorage.getItem('css_user');
        if (token && stored) {
            try {
                setUser(JSON.parse(stored));
            } catch (_) { }
        }
        setLoading(false);
    }, []);

    const login = useCallback(async (email, password) => {
        const data = await apiLogin({ email, password });
        localStorage.setItem('css_token', data.token);
        localStorage.setItem('css_user', JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
    }, []);

    const register = useCallback(async (name, email, password) => {
        const data = await apiRegister({ name, email, password });
        localStorage.setItem('css_token', data.token);
        localStorage.setItem('css_user', JSON.stringify(data.user));
        setUser(data.user);
        return data.user;
    }, []);

    const logout = useCallback(() => {
        localStorage.removeItem('css_token');
        localStorage.removeItem('css_user');
        setUser(null);
    }, []);

    return (
        <AuthContext.Provider value={{ user, loading, login, register, logout }}>
            {children}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
    return ctx;
}
