import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { GoogleLogin } from '@react-oauth/google';
import { ArrowLeft, Lock, Mail, Eye, EyeOff, Sun, Moon } from 'lucide-react';
import { motion } from 'framer-motion';
import { useTheme } from '../context/ThemeContext';

const Login = () => {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');

    // ✅ FIXED ROLE DEFAULT
    const [activeRole, setActiveRole] = useState('DRIVER');

    const { login, googleLogin } = useAuth() || {};
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();

const handleLogin = async (e) => {
    e.preventDefault();
    setError('');

    const res = await login(email, password);

    if (!res.success) {
        setError(res.message);
        return;
    }

    const role = res.role?.toUpperCase().trim();

    console.log("Logged in role:", role);

    if (role === "ADMIN") {
        navigate("/admin");
    } 
    else if (role === "PROVIDER") {
        navigate("/owner");
    } 
    else if (role === "DRIVER") {
        navigate("/driver");
    } 
    else {
        navigate("/");
    }
};




    const tabs = [
        { id: 'DRIVER', label: 'Driver' },
        { id: 'PROVIDER', label: 'Space Owner' },
        { id: 'ADMIN', label: 'Admin' }
    ];

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#050505] relative overflow-hidden font-sans transition-colors duration-300">

            {/* Background */}
            <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full bg-blue-400/20 dark:bg-blue-600/10 blur-[120px]" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] rounded-full bg-purple-400/20 dark:bg-purple-600/10 blur-[120px]" />

            {/* Theme Toggle */}
            <button
                onClick={toggleTheme}
                className="absolute top-6 right-6 p-3 rounded-full bg-white/10 dark:bg-white/5 backdrop-blur-md border border-gray-200 dark:border-white/10 text-gray-800 dark:text-gray-200 hover:bg-white/20 dark:hover:bg-white/10 transition-all z-50 shadow-lg"
            >
                {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="w-full max-w-md z-10 p-8 rounded-3xl bg-white/70 dark:bg-black/40 backdrop-blur-2xl border border-white/40 dark:border-white/10 shadow-2xl relative"
            >
                <Link to="/" className="absolute top-6 left-6 text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors">
                    <ArrowLeft size={20} />
                </Link>

                <div className="text-center mb-8">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-gradient-to-tr from-blue-600 to-purple-600 text-white font-bold text-xl mb-4 shadow-lg">
                        P
                    </div>
                    <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
                        Welcome Back
                    </h2>
                    <p className="text-gray-500 dark:text-gray-400 text-sm">
                        Sign in to access your dashboard
                    </p>
                </div>

                {/* Role Tabs */}
                <div className="flex p-1 bg-gray-100 dark:bg-black/40 rounded-xl mb-8 border border-gray-200 dark:border-white/5">
                    {tabs.map((tab) => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveRole(tab.id)}
                            className={`flex-1 py-2.5 text-xs font-bold uppercase tracking-wider rounded-lg transition-all duration-300 ${
                                activeRole === tab.id
                                    ? 'bg-white dark:bg-white/10 text-black dark:text-white shadow-md border border-gray-200 dark:border-white/10'
                                    : 'text-gray-500 hover:text-gray-700 dark:hover:text-gray-300'
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {error && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 p-3 rounded-xl mb-6 text-sm text-center"
                    >
                        {error}
                    </motion.div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">

                    {/* Email */}
                    <div className="relative group">
                        <Mail className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-blue-500 transition-colors" size={18} />
                        <input
                            type="email"
                            autoComplete="email"
                            className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl pl-12 pr-4 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-blue-500/50 transition-all"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@example.com"
                            required
                        />
                    </div>

                    {/* Password */}
                    <div className="relative group">
                        <Lock className="absolute left-4 top-3.5 text-gray-400 group-focus-within:text-purple-500 transition-colors" size={18} />
                        <input
                            type={showPassword ? "text" : "password"}
                            autoComplete="current-password"
                            className="w-full bg-white dark:bg-black/20 border border-gray-200 dark:border-white/10 rounded-xl pl-12 pr-12 py-3 text-gray-900 dark:text-white focus:outline-none focus:border-purple-500/50 transition-all"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                        <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-4 top-3.5 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
                        >
                            {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white font-bold py-3.5 rounded-xl transition-all transform hover:scale-[1.02] shadow-lg mt-2"
                    >
                        Sign In as {tabs.find(t => t.id === activeRole)?.label}
                    </button>

                    <div className="flex justify-center mt-4">
                        <GoogleLogin
                            onSuccess={async (res) => {
                                if (googleLogin) await googleLogin(res.credential);
                            }}
                            onError={() => setError('Google Login Failed')}
                            theme={theme === 'dark' ? "filled_black" : "outline"}
                            shape="circle"
                        />
                    </div>
                </form>

                <p className="text-center mt-8 text-gray-500 text-sm">
                    New to ParkEase?{" "}
                    <Link to="/register" className="text-blue-600 dark:text-white font-bold hover:underline">
                        Create Account
                    </Link>
                </p>
            </motion.div>
        </div>
    );
};

export default Login;
