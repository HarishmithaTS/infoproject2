import React, { createContext, useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { jwtDecode } from 'jwt-decode';

const AuthContext = createContext();

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within AuthProvider");
    }
    return context;
};

export const AuthProvider = ({ children }) => {

    const [user, setUser] = useState(null);
    const [token, setToken] = useState(localStorage.getItem('token') || null);
    const [loading, setLoading] = useState(true);

    const navigate = useNavigate();

    // ---------------- LOGOUT ----------------
    const logout = () => {
        setUser(null);
        setToken(null);
        localStorage.removeItem('token');
        delete axios.defaults.headers.common['Authorization'];
        navigate('/login');
    };

    // ---------------- LOGIN ----------------
    const login = async (email, password) => {
        try {
            const { data } = await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5002/api'}/auth/login`,
                { email, password }
            );

            const normalizedRole = data.role
                ?.replace("ROLE_", "")
                ?.toUpperCase()
                ?.trim();

            const userData = {
                name: data.name,
                email: data.email,
                role: normalizedRole
            };

            setToken(data.token);
            setUser(userData);

            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            localStorage.setItem("token", data.token);

            return { success: true, role: normalizedRole };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Login failed'
            };
        }
    };

    // ---------------- REGISTER ----------------
    const register = async (name, email, password, role) => {
        try {
            await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5002/api'}/auth/register`,
                { name, email, password, role }
            );

            return { success: true };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Registration failed'
            };
        }
    };

    // ---------------- GOOGLE LOGIN ----------------
    const googleLogin = async (credential) => {
        try {
            const { data } = await axios.post(
                `${import.meta.env.VITE_API_URL || 'http://localhost:5002/api'}/auth/google`,
                { token: credential }
            );

            const normalizedRole = data.role
                ?.replace("ROLE_", "")
                ?.toUpperCase()
                ?.trim();

            const userData = {
                name: data.name,
                email: data.email,
                role: normalizedRole
            };

            setToken(data.token);
            setUser(userData);

            axios.defaults.headers.common['Authorization'] = `Bearer ${data.token}`;
            localStorage.setItem("token", data.token);

            return { success: true, role: normalizedRole };

        } catch (error) {
            return {
                success: false,
                message: error.response?.data?.message || 'Google login failed'
            };
        }
    };

    // ---------------- TOKEN RESTORE (NO /auth/me) ----------------
    useEffect(() => {
        if (!token) {
            setLoading(false);
            return;
        }

        try {
            const decoded = jwtDecode(token);

            if (decoded.exp * 1000 < Date.now()) {
                logout();
                setLoading(false);
                return;
            }

            axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;

            // Restore minimal user info from token
            setUser({
                email: decoded.sub,
                role: decoded.role?.replace("ROLE_", "")?.toUpperCase() || "DRIVER"
            });

        } catch (error) {
            logout();
        }

        setLoading(false);

    }, [token]);

    return (
        <AuthContext.Provider value={{
            user,
            login,
            register,
            googleLogin,
            logout,
            loading
        }}>
            {loading ? (
                <div className="min-h-screen bg-black text-white flex items-center justify-center">
                    <div className="text-center">
                        <h2 className="text-xl font-bold animate-pulse">
                            ParkEase Initializing...
                        </h2>
                    </div>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
};
