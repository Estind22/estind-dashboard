"use client"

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
    const logoSrc = '/logo2L.png'; // Use default light logo on the white login container card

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
        router.replace('/dashboard');
    };

    // Device tracking setup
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
            const deviceInfo = getDeviceInfo();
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
            const token = resp.data?.accessToken;
            const sessionId = resp.data?.sessionId;

            setAuth(userData, token, sessionId);
            router.replace("/dashboard");
        } catch (error) {
            console.log("Error:", error?.response?.data?.message || error?.message);
            setErrorMessage(error?.response?.data?.message || error?.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-background p-0 lg:p-4">
            {/* Full Screen Rounded Image Container with Dark Shades Overlay */}
            <div
                className="relative flex-1 w-full lg:rounded-3xl overflow-hidden flex items-center justify-center bg-cover bg-center bg-no-repeat py-12 px-4 sm:px-6"
                style={{
                    backgroundImage: 'url(https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=2070&q=80)'
                }}
            >
                {/* Full screen dark shades overlay */}
                <div className="absolute inset-0 bg-black/60 backdrop-blur-[1px]"></div>

                {/* Floating Centered Login Form Card */}
                <div className="relative z-10 w-full max-w-md bg-white rounded-2xl p-6 sm:p-8 shadow-2xl border border-gray-100/50">
                    <div className="flex justify-center mb-6">
                        <img src={logoSrc} alt="Logo" className="h-12 object-contain" />
                    </div>
                    <div className="text-center mb-6">
                        <h2 className="text-2xl font-black text-gray-900 tracking-tight">Welcome Back!</h2>
                        <p className="text-xs text-gray-500 mt-1 font-medium">Log in to access your dashboard</p>
                    </div>

                    {user ? (
                        // CONTINUE CARD (unified responsive styling)
                        <div className="flex justify-center">
                            <div
                                onClick={handleContinue}
                                className="w-full cursor-pointer rounded-2xl border-2 border-solid border-black p-4 shadow-sm transition-all duration-200 active:scale-[0.98]"
                            >
                                <div className="flex flex-col items-center rounded-xl border-2 border-dotted border-black p-4">
                                    <div className="h-20 w-20 rounded-full border-2 flex items-center justify-center text-black text-3xl font-bold">
                                        {(user?.name || user?.email || "U").charAt(0).toUpperCase()}
                                    </div>
                                    <div className="mt-3 text-center">
                                        <p className="text-base font-semibold text-gray-800">{user?.name || "User"}</p>
                                        {user?.email && <p className="text-xs text-gray-600 mt-0.5">{user.email}</p>}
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
                                <TextField
                                    {...register('uniqueId', { required: 'Unique ID is required' })}
                                    variant="outlined"
                                    label="Unique ID"
                                    placeholder="Enter your unique id"
                                    error={Boolean(errors.uniqueId)}
                                    size="small"
                                />
                                {errors.uniqueId && <FormHelperText>{errors.uniqueId.message}</FormHelperText>}
                            </FormControl>
                            <FormControl fullWidth margin="normal" error={Boolean(errors.password)}>
                                <TextField
                                    variant="outlined"
                                    label="Password"
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    {...register('password', { required: 'Password is required' })}
                                    InputProps={{
                                        endAdornment: (
                                            <InputAdornment position="end">
                                                <IconButton
                                                    aria-label={showPassword ? 'hide password' : 'show password'}
                                                    onClick={() => setShowPassword((s) => !s)}
                                                    edge="end"
                                                >
                                                    {showPassword ? <VisibilityOff /> : <Visibility />}
                                                </IconButton>
                                            </InputAdornment>
                                        ),
                                    }}
                                    error={Boolean(errors.password)}
                                    size="small"
                                />
                                {errors.password && <FormHelperText>{errors.password.message}</FormHelperText>}
                            </FormControl>
                            {errorMessage && <p className='text-red-500 text-sm text-center mt-3'>{errorMessage}</p>}
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                sx={{ mt: 3, py: 1.2, bgcolor: 'black', '&:hover': { bgcolor: 'grey.900' }, textTransform: 'none', fontWeight: 'bold' }}
                                disabled={loading}
                                loading={loading}
                            >
                                {loading ? 'Signing in...' : 'Sign In'}
                            </Button>
                        </Box>
                    )}
                </div>
            </div>
        </div>
    )
}