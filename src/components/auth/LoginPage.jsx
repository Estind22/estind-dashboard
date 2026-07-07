'use client'

import axios from 'axios'
import React, { useEffect, useState } from 'react'
import { Box, Button, TextField, FormControl, FormHelperText, InputAdornment, IconButton, } from '@mui/material'
import { useForm } from 'react-hook-form'
import { Visibility, VisibilityOff } from '@mui/icons-material'
import { useAuthStore } from '@/stores/useAuthStore';
import { useRouter } from 'next/navigation'
import { v4 as uuidv4 } from "uuid";
import { getDeviceInfo } from '@/utils/device'
import Link from 'next/link'
import { USERTYPE } from '@/lib/constants'
import LoginWithAnotherAccount from './LoginWithAnotherAccount'
import { useThemeStore } from '@/stores/useThemeStore'

export default function LoginPage() {
    const router = useRouter();
    const [showPassword, setShowPassword] = useState(false)
    const [loading, setLoading] = useState(false)
    const [errorMessage, setErrorMessage] = useState(null)

    const { user, setAuth, initializeAuth } = useAuthStore();
    const { mode, isHydrated } = useThemeStore();
    const logoSrc = isHydrated && mode === 'dark' ? '/logo2DT.png' : '/logo2L.png';

    // useForm hook
    const {
        register,
        handleSubmit,
        formState: { errors },
    } = useForm({
        defaultValues: { uniqueId: '', password: '' },
    })

    // initialize auth
    useEffect(() => {
        initializeAuth();
    }, []);

    const handleContinue = () => {
        if (!user) return;

        if (user.role === USERTYPE.ADMIN) {
            router.replace('/dashboard');
        } else {
            router.replace('/dashboard');
        }
    };


    // earlier in file
    const deviceIdKey = "crm_device_id";
    let _deviceId = null;
    if (typeof window !== "undefined") {
        _deviceId = localStorage.getItem(deviceIdKey) || null;
        if (!_deviceId) {
            _deviceId = uuidv4();
            localStorage.setItem(deviceIdKey, _deviceId);
        }
    }

    // Login api call
    const onSubmit = async (data) => {
        setLoading(true);
        setErrorMessage(null);

        try {
            const deviceInfo = getDeviceInfo(); // { isMobile, isTablet, platform, name? }

            const payload = {
                uniqueId: data.uniqueId,
                password: data.password,
                deviceId: _deviceId,
                deviceType: deviceInfo.isMobile ? "mobile" : deviceInfo.isTablet ? "tablet" : "desktop",
                deviceName: deviceInfo.name || deviceInfo.platform || null
            };

            const res = await axios.post(`${process.env.NEXT_PUBLIC_BACKEND_URL}/auth/login`, payload)
            if (!res?.data) throw new Error("Invalid response");

            const resp = res.data;
            const userData = resp.data?.user;
            // console.log(userData)
            const token = resp.data?.accessToken;
            const sessionId = resp.data?.sessionId;

            setAuth(userData, token, sessionId);

            // redirect to dashboard
            router.replace("/dashboard");
        } catch (error) {
            console.log("Error:", error?.response?.data?.message || error?.message);
            setErrorMessage(error?.response?.data?.message || error?.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-background p-0 lg:p-7">
            {/* Left Side - Image Panel (inset with rounded corners) */}
            <div className="hidden lg:block lg:w-[63%] relative overflow-hidden rounded-3xl">
                {/* Background Image */}
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: 'url(https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)'
                    }}
                >
                    {/* Semi-transparent gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/85 via-indigo-900/85 to-purple-950/90"></div>
                </div>

                {/* Content on image */}
                <div className="relative z-10 flex flex-col justify-end h-full p-12">
                    <div className="max-w-2xl">
                        <h1 className="text-5xl font-extrabold text-white mb-4 leading-tight tracking-tight">
                            Transform Your <br /> <span className="text-blue-300">Sales Process</span>
                        </h1>
                        <p className="text-base text-gray-300 leading-relaxed">
                            Experience the power of modern CRM technology to drive your business growth and customer relationships.
                        </p>

                        {/* 3 Glassmorphic Feature Boxes */}
                        <div className="grid grid-cols-3 gap-4 mt-8 w-full">
                            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-center transition-all duration-300 hover:bg-white/15">
                                <h3 className="font-semibold text-white text-sm">Real-time Analytics</h3>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-center transition-all duration-300 hover:bg-white/15">
                                <h3 className="font-semibold text-white text-sm">Lead Tracking</h3>
                            </div>
                            <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-4 text-center transition-all duration-300 hover:bg-white/15">
                                <h3 className="font-semibold text-white text-sm">Smart Automation</h3>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex-1 flex flex-col min-h-screen lg:min-h-0">

                {/* ===== MOBILE: Gradient Header ===== */}
                <div className="lg:hidden h-[40vh] relative flex flex-col items-center justify-center px-6 rounded-b-[2rem] overflow-hidden">
                    {/* Background Image */}
                    <div
                        className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                        style={{
                            backgroundImage: 'url(https://images.unsplash.com/photo-1552664730-d307ca884978?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80)'
                        }}
                    ></div>
                    {/* Semi-transparent gradient overlay */}
                    <div className="absolute inset-0 bg-gradient-to-br from-blue-900/85 via-indigo-900/85 to-purple-950/90"></div>

                    {/* Content */}
                    <div className="relative z-10 flex flex-col items-center">
                        <div className="bg-white rounded-full px-6 py-3 mb-8">
                            <img
                                src="/logo2L.png"
                                alt="Logo"
                                className="h-14 object-contain"
                            />
                        </div>
                        <h2 className="text-2xl font-extrabold text-white text-center tracking-tight">
                            Welcome Back!
                        </h2>
                        <p className="text-sm text-blue-100 text-center mt-1.5 font-medium">
                            Log in to access your dashboard
                        </p>
                    </div>
                </div>

                {/* ===== Unified Form & Footer Section ===== */}
                <div className="flex-1 flex flex-col bg-background px-6 py-4 lg:px-16 lg:py-10">
                    <div className="flex-1 flex items-start lg:items-center justify-center pt-2 lg:pt-0">
                        <div className="w-full max-w-sm lg:max-w-md lg:bg-card lg:border lg:border-border lg:rounded-xl lg:p-8 lg:shadow-none">
                            {/* DESKTOP ONLY: Logo and Heading */}
                            <div className="hidden lg:block">
                                <div className="flex justify-center mb-5">
                                    <img src={logoSrc} alt="Logo" className="h-14 object-contain" />
                                </div>
                                <div className="text-center mb-8">
                                    <h2 className="text-3xl font-extrabold tracking-tight">Welcome Back!</h2>
                                    <p className="text-sm text-gray-500 mt-2 font-medium">Log in to access your dashboard</p>
                                </div>
                            </div>

                            {user ? (
                                // CONTINUE CARD (unified responsive styling)
                                <div className="flex justify-center">
                                    <div
                                        onClick={handleContinue}
                                        className="w-full cursor-pointer rounded-2xl border-2 border-solid border-black p-4 shadow-sm transition-all duration-200 active:scale-[0.98]"
                                    >
                                        <div className="flex flex-col items-center rounded-xl border-2 border-dotted border-black p-4">
                                            <div className="h-20 lg:h-24 w-20 lg:w-24 rounded-full border-2 flex items-center justify-center text-black text-3xl lg:text-4xl font-bold">
                                                {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                                            </div>
                                            <div className="mt-3 text-center">
                                                <p className="text-base lg:text-lg font-semibold text-gray-800">{user?.name || "User"}</p>
                                                {user?.email && <p className="text-xs lg:text-sm text-gray-600 mt-0.5">{user.email}</p>}
                                            </div>
                                        </div>
                                        <div className="mt-4 flex flex-col gap-3">
                                            <div className="w-full rounded-lg bg-black hover:bg-black/85 py-2 text-center text-white font-medium tracking-wide">Continue</div>
                                            <div onClick={(e) => { e.stopPropagation(); }}><LoginWithAnotherAccount /></div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
                                    <FormControl fullWidth margin="normal" error={Boolean(errors.uniqueId)}>
                                        <TextField {...register('uniqueId', { required: 'Unique ID is required' })} variant="outlined" label="Unique ID" placeholder="Enter your unique id" error={Boolean(errors.uniqueId)} />
                                        {errors.uniqueId && <FormHelperText>{errors.uniqueId.message}</FormHelperText>}
                                    </FormControl>
                                    <FormControl fullWidth margin="normal" error={Boolean(errors.password)}>
                                        <TextField variant="outlined" label="Password" id="password" type={showPassword ? 'text' : 'password'} {...register('password', { required: 'Password is required' })} InputProps={{ endAdornment: (<InputAdornment position="end"><IconButton aria-label={showPassword ? 'hide the password' : 'display the password'} onClick={() => setShowPassword((s) => !s)} edge="end">{showPassword ? <VisibilityOff /> : <Visibility />}</IconButton></InputAdornment>), }} error={Boolean(errors.password)} />
                                        {errors.password && <FormHelperText>{errors.password.message}</FormHelperText>}
                                    </FormControl>
                                    {errorMessage && <p className='text-red-500 text-sm text-center mt-3'>{errorMessage}</p>}
                                    <Button type="submit" fullWidth variant="contained" sx={{ mt: 3 }} disabled={loading} loading={loading} color="primary">{loading ? 'Signing in...' : 'Sign In'}</Button>
                                </Box>
                            )}
                        </div>
                    </div>
                    {/* Unified Footer (unified responsive styling) */}
                    <div className="pt-6 lg:pt-6 mt-auto">
                        <div className="bg-card2 border border-border2 rounded-2xl p-4 lg:bg-transparent lg:border-none lg:p-0">
                            <div className="grid grid-cols-2 gap-y-3 gap-x-4 lg:flex lg:flex-wrap lg:justify-center lg:gap-4 text-xs font-semibold text-gray-500 lg:text-gray-400">
                                <Link href="/about" className="hover:text-gray-700 lg:hover:text-gray-600 transition-colors text-center lg:text-left">
                                    About Us
                                </Link>
                                <Link href="https://www.browndevs.com/contact-us" className="hover:text-gray-700 lg:hover:text-gray-600 transition-colors text-center lg:text-left">
                                    Contact Us
                                </Link>
                                <Link href="/terms-and-conditions" className="hover:text-gray-700 lg:hover:text-gray-600 transition-colors text-center lg:text-left">
                                    Terms & Conditions
                                </Link>
                                <Link href="/privacyPolicy" className="hover:text-gray-700 lg:hover:text-gray-600 transition-colors text-center lg:text-left">
                                    Privacy Policy
                                </Link>
                            </div>
                        </div>
                        <p className="text-center text-[10px] lg:text-[11px] text-gray-300 mt-4 lg:mt-2">© {new Date().getFullYear()} Brown Devs. All rights reserved.</p>
                    </div>
                </div>
            </div>
        </div>
    )
}