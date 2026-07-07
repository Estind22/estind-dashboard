import React from 'react';
import InnerDashboardLayout from '@/components/dashboard/InnerDashboardLayout';
import { Skeleton } from '@mui/material';

export default function Loading() {
    return (
        <InnerDashboardLayout>
            <div className="max-w-5xl mx-auto py-4 sm:p-4">
                {/* Header */}
                <div className="flex justify-between items-center mb-4">
                    <div>
                        <h1 className="text-xl sm:text-2xl font-bold">My Profile</h1>
                        <p className="text-sm text-gray-500">
                            View your account information
                        </p>
                    </div>
                </div>

                {/* Main Card Skeleton */}
                <div className="bg-card border border-border rounded-2xl p-3 sm:p-6 pt-6">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
                        {/* Profile Image Section Skeleton */}
                        <div className="flex flex-col items-center justify-center gap-3">
                            <Skeleton variant="circular" width={112} height={112} className="sm:w-36 sm:h-36" />
                            <div className="text-center w-full flex flex-col items-center">
                                <Skeleton variant="text" width="60%" height={30} />
                                <Skeleton variant="text" width="40%" height={20} />
                            </div>
                        </div>

                        {/* Profile Details Skeleton */}
                        <div className="md:col-span-2 space-y-3 sm:space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                                <Skeleton variant="rectangular" width="100%" height={70} sx={{ borderRadius: 3 }} />
                            </div>
                            <Skeleton variant="rectangular" width="100%" height={50} sx={{ borderRadius: 3 }} />
                        </div>
                    </div>
                </div>

                {/* Active Sessions Skeleton */}
                <div className="mt-6">
                    <Skeleton variant="rectangular" width="100%" height={200} sx={{ borderRadius: 3 }} />
                </div>
            </div>
        </InnerDashboardLayout>
    );
}
